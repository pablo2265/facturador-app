const express = require('express');
const router = express.Router();
const { db } = require('../config/db');

// Informe de facturas emitidas
router.get('/facturas', (req, res) => {
  db.all('SELECT * FROM factura', [], (err, rows) => {
    res.render('informes-facturas', { 
      title: 'Informes Facturas', 
      facturas: rows || [] 
    });
  });
});

// Informe de movimientos de cuenta
router.get('/cuenta', (req, res) => {
  db.all('SELECT * FROM cuenta', [], (err, rows) => {
    res.render('cuenta', { 
      title: 'Informes Cuenta', 
      movimientos: rows || [] 
    });
  });
});

module.exports = router;