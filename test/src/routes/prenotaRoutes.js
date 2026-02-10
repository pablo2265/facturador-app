const express = require('express');
const router = express.Router();
const { db } = require('../config/db');

// GET: lista todas las prenotas
router.get('/', (req, res) => {
  db.all('SELECT * FROM prenota ORDER BY fecha DESC', [], (err, rows) => {
    if (err) {
      console.error('Error al consultar prenotas:', err.message);
      return res.render('prenota', { title: 'PreNotas', prenotas: [] });
    }
    res.render('prenota', { title: 'PreNotas', prenotas: rows });
  });
});

// GET: prenotas por empresa
router.get('/empresa/:id', (req, res) => {
  const id = req.params.id;
  db.all('SELECT * FROM prenota WHERE id_empresa = ? ORDER BY fecha DESC', [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// GET: prenotas por número de factura
router.get('/factura/:numero', (req, res) => {
  const numero = req.params.numero;
  db.all('SELECT * FROM prenota WHERE numero_factura = ?', [numero], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

module.exports = router;