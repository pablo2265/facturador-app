const express = require('express');
const router = express.Router();
const { db } = require('../config/db');

// GET /cuenta → lista todos los movimientos ordenados por fecha DESC
router.get('/', (req, res) => {
  db.all(`SELECT * FROM cuenta ORDER BY fecha DESC`, [], (err, rows) => {
    if (err) {
      console.error('Error al cargar movimientos:', err);
      return res.render('cuenta', { 
        title: 'Cuenta', 
        movimientos: [], 
        error: 'Error al cargar movimientos.' 
      });
    }
    res.render('cuenta', { 
      title: 'Cuenta', 
      movimientos: rows || [], 
      error: null 
    });
  });
});

module.exports = router;