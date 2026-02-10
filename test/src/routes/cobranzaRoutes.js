const express = require('express');
const router = express.Router();
const { db } = require('../config/db'); // conexión sqlite3 clásico

// 1️⃣ GET /cobranza → página principal
router.get('/', (req, res) => {
  const idEmpresa = req.query.id_empresa || '';

  if (!idEmpresa) {
    return res.render('cobranza', { cobranzas: [], empresa: '', saldo: 0 });
  }

  // Buscar movimientos de esa empresa
  db.all("SELECT * FROM cuenta WHERE id_empresa = ?", [idEmpresa], (err, rows) => {
    if (err) {
      return res.status(500).send("Error al cargar movimientos");
    }

    // Buscar nombre de la empresa
    db.get("SELECT empresa FROM empresa WHERE id_empresa = ?", [idEmpresa], (err2, empresaRow) => {
      if (err2 || !empresaRow) {
        return res.status(400).send("Empresa no encontrada");
      }

      // Calcular saldo
      db.get(`
        SELECT 
          SUM(CASE WHEN movimiento = 'debito' THEN valor ELSE 0 END) -
          SUM(CASE WHEN movimiento = 'credito' THEN valor ELSE 0 END) AS saldo
        FROM cuenta
        WHERE id_empresa = ?
      `, [idEmpresa], (err3, saldoRow) => {
        if (err3) {
          return res.status(500).send("Error al calcular saldo");
        }

        const saldo = saldoRow?.saldo || 0;
        res.render('cobranza', { 
          cobranzas: rows, 
          empresa: empresaRow.empresa, 
          saldo 
        });
      });
    });
  });
});

// 2️⃣ POST /cobranza → registrar cobranza (crédito)
router.post('/', (req, res) => {
  const { id_empresa, valor } = req.body;

  db.get("SELECT empresa FROM empresa WHERE id_empresa = ?", [id_empresa], (err, row) => {
    if (err || !row) {
      return res.status(400).send("Empresa no encontrada");
    }

    const empresa = row.empresa;
    const fecha = new Date().toISOString().slice(0,10);

    db.run(
      `INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor)
       VALUES (?, ?, ?, 'credito', ?)`,
      [fecha, id_empresa, empresa, valor],
      function(err) {
        if (err) {
          return res.status(500).send("Error al registrar cobranza");
        }
        res.redirect('/cobranza?id_empresa=' + id_empresa);
      }
    );
  });
});

// 3️⃣ GET /cobranza/ticket → lista todas las empresas con saldo distinto de 0
router.get('/ticket', (req, res) => {
  db.all(`
    SELECT id_empresa, empresa,
           SUM(CASE WHEN movimiento = 'debito' THEN valor ELSE 0 END) -
           SUM(CASE WHEN movimiento = 'credito' THEN valor ELSE 0 END) AS saldo
    FROM cuenta
    GROUP BY id_empresa, empresa
    HAVING saldo <> 0
  `, [], (err, rows) => {
    if (err) {
      return res.status(500).send("Error al generar ticket");
    }
    res.render('ticket', { clientes: rows });
  });
});

// 4️⃣ GET /cobranza/movimientos/:idEmpresa → últimos 20 movimientos de una empresa
router.get('/movimientos/:idEmpresa', (req, res) => {
  const idEmpresa = req.params.idEmpresa;

  db.all(`
    SELECT fecha, id_empresa, empresa, movimiento, valor
    FROM cuenta
    WHERE id_empresa = ?
    ORDER BY fecha DESC
    LIMIT 20
  `, [idEmpresa], (err, rows) => {
    if (err) {
      return res.status(500).send("Error al cargar movimientos");
    }

    let saldo = 0;
    const movimientos = rows.reverse().map(m => {
      if (m.movimiento === 'debito') saldo += m.valor;
      if (m.movimiento === 'credito') saldo -= m.valor;
      return { ...m, saldo };
    });

    res.render('movimientos', { movimientos });
  });
});

router.get('/movimientos', (req, res) => {
  const idEmpresa = req.query.idEmpresa;
  if (!idEmpresa) {
    return res.status(400).send("Falta idEmpresa");
  }

  db.all(`
    SELECT fecha, id_empresa, empresa, movimiento, valor
    FROM cuenta
    WHERE id_empresa = ?
    ORDER BY fecha DESC
    LIMIT 20
  `, [idEmpresa], (err, rows) => {
    if (err) {
      return res.status(500).send("Error al cargar movimientos");
    }

    let saldo = 0;
    const movimientos = rows.reverse().map(m => {
      if (m.movimiento === 'debito') saldo += m.valor;
      if (m.movimiento === 'credito') saldo -= m.valor;
      return { ...m, saldo };
    });

    res.render('movimientos', { movimientos });
  });
});

module.exports = router;