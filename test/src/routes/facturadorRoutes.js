const express = require('express');
const router = express.Router();
const { db } = require('../config/db');

// GET principal: limpia prenota al entrar
router.get('/', (req, res) => {
  db.run('DELETE FROM prenota', [], () => {
    res.render('facturador', {
      title: 'Facturador',
      prenota: [],
      focus: 'id_empresa',
      id_empresa: '',
      empresa: '',
      telefono: '',
      numero_factura: '',
      fecha: new Date().toISOString().slice(0,10)
    });
  });
});

// POST prenota: agrega ítem y vuelve a producto
router.post('/prenota', (req, res) => {
  const { numero_factura, fecha, id_empresa, empresa, telefono, codigo_producto, producto, cantidad, precio } = req.body;
  const subtotal = Number(cantidad) * Number(precio);

  db.get('SELECT SUM(subtotal) as total FROM prenota WHERE numero_factura = ?', [numero_factura], (err, row) => {
    const total = (row?.total || 0) + subtotal;

    db.run(
      'INSERT INTO prenota (numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total],
      () => {
        db.all('SELECT * FROM prenota WHERE numero_factura = ?', [numero_factura], (err2, rows) => {
          res.render('facturador', {
            title: 'Facturador',
            prenota: rows || [],
            focus: 'codigo_producto',   // vuelve a producto para seguir digitando
            id_empresa,
            empresa,
            telefono,
            numero_factura,
            fecha
          });
        });
      }
    );
  });
});

// POST cerrar: pasa prenota a factura y cuenta, limpia y redirige
router.post('/cerrar', (req, res) => {
  const { numero_factura, id_empresa, empresa } = req.body;
  if (!numero_factura) return res.redirect('/facturador');

  db.all('SELECT * FROM prenota WHERE numero_factura = ?', [numero_factura], (err, rows) => {
    if (err || !rows || rows.length === 0) return res.redirect('/facturador');

    const total = rows[rows.length - 1].total;
    const fecha = rows[0].fecha;
    if (!total || !fecha) return res.redirect('/facturador');

    db.serialize(() => {
      const stmtFactura = db.prepare(
        'INSERT INTO factura (numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      );
      rows.forEach(item => {
        stmtFactura.run(
          item.numero_factura, item.fecha, item.id_empresa, item.empresa,
          item.codigo_producto, item.producto, item.cantidad, item.precio,
          item.subtotal, item.total
        );
      });
      stmtFactura.finalize();

      db.run(
        'INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor) VALUES (?, ?, ?, ?, ?)',
        [fecha, id_empresa, empresa, 'debito', total]
      );

      db.run('DELETE FROM prenota WHERE numero_factura = ?', [numero_factura], () => {
        res.render('facturador', {
          title: 'Facturador',
          prenota: [],
          focus: 'id_empresa',
          id_empresa: '',
          empresa: '',
          telefono: '',
          numero_factura: '',
          fecha: new Date().toISOString().slice(0,10)
        });
      });
    });
  });
});

module.exports = router;