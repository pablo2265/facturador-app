
const { db } = require('../config/db');
const moment = require('moment');
const { validarItem, validarModoFacturacion, validarIdEmpresa } = require('../utils/validators');
const { ApiError } = require('../middleware/errorHandler');

// Genera número de factura con 4 dígitos
// Ejemplo: 0001, 0042, 0999, etc.
function generarNumeroFactura() {
  return Math.floor(Math.random() * 10000).toString().padStart(4, '0');
}

// Fecha del sistema en formato YYYY-MM-DD
function fechaSistema() {
  // Devolver fecha en formato ISO (YYYY-MM-DD) para almacenar en la BD
  return moment().format('YYYY-MM-DD');
}

// 📌 Buscar empresa por ID
exports.buscarEmpresa = (req, res) => {
  const id = req.query.id_empresa;
  db.get("SELECT * FROM empresa WHERE id_empresa = ?", [id], (err, empresa) => {
    if (err || !empresa) return res.status(404).send("Empresa no encontrada");
    res.json(empresa);
  });
};

// 📌 Buscar producto por código
exports.buscarProducto = (req, res) => {
  const codigo = req.query.codigo_producto;
  db.get("SELECT * FROM producto WHERE codigo_producto = ?", [codigo], (err, producto) => {
    if (err || !producto) return res.status(404).send("Producto no encontrado");
    res.json(producto);
  });
};

// 📌 Agregar ítem a prenota
exports.agregarItem = (req, res, next) => {
  try {
    const { id_empresa, empresa, codigo_producto, producto, cantidad, precio } = req.body;
    
    // Validar datos
    const validacion = validarItem({ id_empresa, codigo_producto, cantidad, precio });
    if (!validacion.valid) {
      throw new ApiError(validacion.errors.join(', '), 400);
    }
    
    if (!empresa || empresa.trim() === '') {
      throw new ApiError('Nombre de empresa requerido', 400);
    }
    
    if (!producto || producto.trim() === '') {
      throw new ApiError('Nombre de producto requerido', 400);
    }
    
    const subtotal = validacion.value.cantidad * validacion.value.precio;
    const total = subtotal;
    const numero_factura = generarNumeroFactura();
    const fecha = fechaSistema();

    db.run(
      `INSERT INTO prenota (numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [numero_factura, fecha, validacion.value.id_empresa, empresa.trim(), validacion.value.codigo_producto, producto.trim(), validacion.value.cantidad, validacion.value.precio, subtotal, total],
      err => {
        if (err) {
          console.error('Error al agregar ítem:', err);
          throw new ApiError('Error al agregar ítem: ' + err.message, 500);
        }
        res.json({ ok: true, message: 'Ítem agregado correctamente' });
      }
    );
  } catch (err) {
    next(err);
  }
};

// 📌 Cerrar venta (modo g o p)
exports.cerrarVenta = (req, res, next) => {
  try {
    const { modo } = req.body; // 'g' o 'p'
    
    // Validar modo
    const validacionModo = validarModoFacturacion(modo);
    if (!validacionModo.valid) {
      throw new ApiError(validacionModo.error, 400);
    }
    
    const numero_factura = generarNumeroFactura();
    const fecha = fechaSistema();

    db.all("SELECT * FROM prenota", [], (err, items) => {
      try {
        if (err) {
          console.error('Error al leer prenota:', err);
          throw new ApiError('Error al leer prenota: ' + err.message, 500);
        }
        if (!items || items.length === 0) {
          console.log('Cerrar venta: prenota vacía');
          throw new ApiError("Prenota vacía", 400);
        }

        console.log(`Cerrar venta: items en prenota = ${items.length}, numero_factura = ${numero_factura}`);

        // 👉 sumar todos los subtotales
        const total = items.reduce((acc, it) => acc + it.subtotal, 0);
        const { id_empresa, empresa } = items[0];

        // Insertar en factura
        const insertFactura = items.map(item => {
          return new Promise((resolve, reject) => {
            const params = [
              numero_factura,
              fecha,
              item.id_empresa,
              item.empresa,
              item.codigo_producto,
              item.producto,
              item.cantidad,
              item.precio,
              item.subtotal,
              total
            ];
            db.run(`INSERT INTO factura VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, params, err => {
              if (err) {
                console.error('Error INSERT factura:', err, 'params:', params);
                return reject(err);
              }
              resolve();
            });
          });
        });

    // Insertar en cuenta (UN SOLO MOVIMIENTO DE DÉBITO POR TODA LA VENTA)
    const insertCuenta = new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor)
         VALUES (?, ?, ?, 'debito', ?)`,
        [fecha, id_empresa, empresa, total],
        (err) => {
          if (err) {
            console.error('Error INSERT cuenta (débito):', err);
            return reject(err);
          }
          console.log('Débito registrado:', total, 'empresa:', empresa);
          resolve();
        }
      );
    });

    // Ejecutar todo (facturas + movimiento en cuenta)
    const allPromises = insertFactura.concat(insertCuenta);
    Promise.all(allPromises)
      .then(() => {
        console.log('Insert factura y conta OK');
        // Calcular saldo anterior/nuevo
        db.get(
          `SELECT SUM(CASE WHEN movimiento='debito' THEN valor ELSE -valor END) as saldo
           FROM cuenta WHERE id_empresa = ?`,
          [id_empresa],
          (err, row) => {
            if (err) return res.status(500).send("Error al calcular saldo");

            const saldoAnterior = (row && row.saldo ? row.saldo - total : 0);
            const saldoNuevo = saldoAnterior + total;

            // Limpiar prenota
            db.run("DELETE FROM prenota", [], err => {
              if (err) {
                console.error('Error al limpiar prenota:', err);
                return res.status(500).send('Error al limpiar prenota: ' + err.message);
              }
              console.log('Prenota limpiada después de cerrar venta');

              // 👉 Caso P: ticket térmico
              if (modo === 'p') {
                let detalleItems = "";
                items.forEach(it => {
                  detalleItems += `x${it.cantidad} ${it.producto}  $${it.subtotal.toFixed(2)}\n`;
                });

                const ticket = `
                  TICKET 5.7cm
                  RECARGAS
                  ---------------------
                  Nro Factura: ${numero_factura}
                  Empresa: ${empresa}
                  Fecha: ${moment(fecha).format('DD/MM/YYYY')}
                  ---------------------
                  Detalle:
                  ${detalleItems}
                  ---------------------
                  Total venta: $${total.toFixed(2)}

                  ---------------------
                  Su estado de cuenta
                  Saldo anterior: $${saldoAnterior.toFixed(2)}
                  Ultima venta: $${total.toFixed(2)}
                  Saldo nuevo: $${saldoNuevo.toFixed(2)}
                  ---------------------
                `;
                return res.json({ mensaje: "Venta cerrada con ticket", ticket });
              }

              // 👉 Caso G: renderizar factura en pantalla
                if (modo === 'g') {
                  return res.json({
                    tipo: 'factura',
                    numero_factura,
                    fecha: moment(fecha).format('DD/MM/YYYY'),
                    empresa,
                    total,
                    saldoAnterior,
                    saldoNuevo
                  });
                }

              res.send("Venta cerrada");
            });
          }
        );
      })
      .catch(err => {
        console.error('Error al cerrar venta:', err);
        next(new ApiError('Error al cerrar venta: ' + err.message, 500));
      });
      } catch (err) {
        next(err);
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.vistaPrincipal = (req, res) => {
  const fechaIso = fechaSistema();
  const fechaDisplay = moment(fechaIso, 'YYYY-MM-DD').format('DD/MM/YYYY');
  db.all("SELECT * FROM prenota", [], (err, rows) => {
    if (err) return res.status(500).send("Error al cargar prenota");
    res.render('facturador', { 
      title: 'Facturador',
      prenota: rows,
      fecha: fechaDisplay
    });
  });
};

// 📌 Reversar factura - Anula una factura y revierte movimientos en cuenta
exports.reversarFactura = (req, res, next) => {
  try {
    const { numero_factura } = req.params;
    
    if (!numero_factura || numero_factura.trim() === '') {
      throw new ApiError('Número de factura requerido', 400);
    }
    
    // Buscar items de esa factura
    db.all(
      'SELECT * FROM factura WHERE numero_factura = ?',
      [numero_factura],
      (err, items) => {
        try {
          if (err) {
            console.error('Error al buscar factura:', err);
            throw new ApiError('Error al buscar factura', 500);
          }
          
          if (!items || items.length === 0) {
            throw new ApiError('Factura no encontrada', 404);
          }
          
          const total = items.reduce((sum, item) => sum + item.subtotal, 0);
          const { id_empresa, empresa } = items[0];
          
          // Eliminar items de factura
          db.run(
            'DELETE FROM factura WHERE numero_factura = ?',
            [numero_factura],
            (err) => {
              try {
                if (err) {
                  console.error('Error al eliminar factura:', err);
                  throw new ApiError('Error al eliminar factura', 500);
                }
                
                // Insertar movimiento de reversión en cuenta (crédito negativo = devolución)
                const fecha = fechaSistema();
                db.run(
                  `INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor)
                   VALUES (?, ?, ?, 'reversión', ?)`,
                  [fecha, id_empresa, empresa, -total],
                  (err) => {
                    if (err) {
                      console.error('Error al registrar reversión:', err);
                      throw new ApiError('Error al registrar reversión', 500);
                    }
                    
                    console.log(`Factura ${numero_factura} reversada: -$${total}`);
                    res.json({
                      ok: true,
                      message: 'Factura reversada exitosamente',
                      numero_factura,
                      total_reversado: total,
                      empresa
                    });
                  }
                );
              } catch (err) {
                next(err);
              }
            }
          );
        } catch (err) {
          next(err);
        }
      }
    );
  } catch (err) {
    next(err);
  }
};

// Diagnóstico rápido: cuenta registros en prenota y factura
exports.diagnostico = (req, res) => {
  db.get('SELECT COUNT(*) AS total_prenota FROM prenota', [], (err1, r1) => {
    if (err1) return res.status(500).send('Error count prenota');
    db.get('SELECT COUNT(*) AS total_factura FROM factura', [], (err2, r2) => {
      if (err2) return res.status(500).send('Error count factura');
      res.json({ prenota: r1.total_prenota || 0, factura: r2.total_factura || 0 });
    });
  });
};