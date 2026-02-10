const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET /cobranza → muestra la página con las cobranzas de una empresa
router.get('/cobranza', (req, res) => {
  const idEmpresa = req.query.id_empresa || '';

  if (!idEmpresa) {
    return res.render('cobranza', { cobranzas: [] });
  }

  db.all(`SELECT * FROM cuenta WHERE id_empresa = ?`, [idEmpresa], (err, rows) => {
    if (err) {
      return res.status(500).send("Error al cargar cobranzas");
    }
    res.render('cobranza', { cobranzas: rows });
  });
});

// POST /cobranza → registra un crédito en cuenta
router.post('/cobranza', (req, res) => {
  const { id_empresa, valor } = req.body;

  // Buscar nombre de la empresa
  db.get(`SELECT nombre FROM empresa WHERE id = ?`, [id_empresa], (err, row) => {
    if (err || !row) {
      return res.status(400).send("Empresa no encontrada");
    }

    const empresa = row.nombre;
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

module.exports = router;