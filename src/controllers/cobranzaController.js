const { db } = require('../config/db');
const moment = require('moment');
const { validarIdEmpresa, validarMonto } = require('../utils/validators');
const { ApiError } = require('../middleware/errorHandler');

// Página principal de cobranza
function verCobranza(req, res) {
  const idEmpresa = req.query.id_empresa;

  if (!idEmpresa) {
    return res.render('cobranza', {
      empresa: null,
      saldo: 0,
      cobranzas: []
    });
  }

  db.get("SELECT empresa FROM empresa WHERE id_empresa = ?", [idEmpresa], (err, row) => {
    if (err || !row) {
      return res.render('cobranza', {
        empresa: "Empresa no encontrada",
        saldo: 0,
        cobranzas: []
      });
    }

    const empresa = row.empresa;

    // Movimientos recientes (ordenados por fecha y número si existiera)
    db.all(
      `SELECT fecha, id_empresa, empresa, movimiento, valor 
       FROM cuenta 
       WHERE id_empresa = ? 
       ORDER BY fecha DESC, rowid DESC 
       LIMIT 20`,
      [idEmpresa],
      (err2, movimientos) => {
        if (err2) return res.status(500).send("Error al obtener movimientos");

        // Calcular saldo
        db.get(
          `SELECT
             SUM(CASE WHEN movimiento = 'debito' THEN valor ELSE 0 END) -
             SUM(CASE WHEN movimiento = 'credito' THEN valor ELSE 0 END) AS saldo
           FROM cuenta WHERE id_empresa = ?`,
          [idEmpresa],
          (err3, saldoRow) => {
            const saldo = saldoRow?.saldo || 0;
            

            res.render('cobranza', {
              empresa,
              saldo,
              cobranzas: movimientos
            });
          }
        );
      }
    );
  });
}

// Registrar nueva cobranza (crédito)
function registrarCobranza(req, res, next) {
  try {
    const { id_empresa, valor } = req.body;
    
    // Validar datos
    const validId = validarIdEmpresa(id_empresa);
    if (!validId.valid) {
      throw new ApiError(validId.error, 400);
    }
    
    const validValor = validarMonto(valor);
    if (!validValor.valid) {
      throw new ApiError(validValor.error, 400);
    }
    
    const fecha = moment().format('YYYY-MM-DD');

    db.get("SELECT empresa FROM empresa WHERE id_empresa = ?", [validId.value], (err, row) => {
      try {
        if (err || !row) {
          throw new ApiError("Empresa no encontrada", 404);
        }

        const empresa = row.empresa;

        db.run(
          `INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor)
           VALUES (?, ?, ?, 'credito', ?)`,
          [fecha, validId.value, empresa, validValor.value],
          (err2) => {
            if (err2) {
              console.error('Error al registrar cobranza:', err2);
              throw new ApiError("Error al registrar cobranza", 500);
            }
            res.redirect('/cobranza/movimientos?id_empresa=' + validId.value);
          }
        );
      } catch (err) {
        next(err);
      }
    });
  } catch (err) {
    next(err);
  }
}

// Ver últimos movimientos
function verMovimientos(req, res) {
  const { id_empresa } = req.query;

  if (!id_empresa) {
    return res.render('cobranza/movimientos', {
      id_empresa: '',
      empresa: null,
      cobranzas: []
    });
  }

  db.get("SELECT empresa FROM empresa WHERE id_empresa = ?", [id_empresa], (err, row) => {
    if (err || !row) {
      return res.render('cobranza/movimientos', {
        id_empresa,
        empresa: "Empresa no encontrada",
        cobranzas: []
      });
    }

    db.all(
      `SELECT fecha, id_empresa, empresa, movimiento, valor 
       FROM cuenta 
       WHERE id_empresa = ? 
       ORDER BY fecha DESC, rowid DESC 
       LIMIT 20`,
      [id_empresa],
      (err2, movimientos) => {
        if (err2) return res.status(500).send("Error al obtener movimientos");

        res.render('cobranza/movimientos', {
          id_empresa,
          empresa: row.empresa,
          cobranzas: movimientos
        });
      }
    );
  });
}

// Ver saldos de clientes
function verSaldosClientes(req, res) {
  db.all(
    `SELECT id_empresa, empresa,
            SUM(CASE WHEN movimiento = 'debito' THEN valor ELSE 0 END) -
            SUM(CASE WHEN movimiento = 'credito' THEN valor ELSE 0 END) AS saldo
     FROM cuenta
     GROUP BY id_empresa, empresa
     ORDER BY empresa ASC`,   // 👈 ordena de A a Z por empresa
    [],
    (err, rows) => {
      if (err) return res.status(500).send("Error al obtener saldos");

      res.render('cobranza/saldos', {
        saldos: rows,
        fecha: moment().format('DD/MM/YYYY') // formato uruguayo
      });
    }
  );
}

// API: Obtener saldo de una empresa (JSON)
function getSaldoEmpresaAPI(req, res, next) {
  try {
    const id_empresa = req.query.id_empresa;
    if (!id_empresa) return res.status(400).json({ error: 'id_empresa requerido' });

    db.get(
      `SELECT
         id_empresa, empresa,
         SUM(CASE WHEN movimiento = 'debito' THEN valor ELSE 0 END) -
         SUM(CASE WHEN movimiento = 'credito' THEN valor ELSE 0 END) AS saldo
       FROM cuenta WHERE id_empresa = ? GROUP BY id_empresa, empresa`,
      [id_empresa],
      (err, row) => {
        if (err) return next(err);
        if (!row) return res.json({ id_empresa, saldo: 0 });
        return res.json({ id_empresa: row.id_empresa, empresa: row.empresa, saldo: row.saldo });
      }
    );
  } catch (err) {
    next(err);
  }
}

module.exports = {
  verCobranza,
  registrarCobranza,
  verMovimientos,
  verSaldosClientes,
  getSaldoEmpresaAPI
};