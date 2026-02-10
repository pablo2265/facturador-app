const express = require('express');
const router = express.Router();
const { db } = require('../config/db');

// GET listado de productos
router.get('/', (req, res) => {
  db.all('SELECT * FROM producto', [], (err, rows) => {
    res.render('producto', { 
      title: 'Productos', 
      productos: rows || [] 
    });
  });
});

// POST nuevo producto
router.post('/', (req, res) => {
  const { codigo_producto, producto, detalle, precio } = req.body;
  db.run(
    'INSERT INTO producto (codigo_producto, producto, detalle, precio) VALUES (?, ?, ?, ?)',
    [codigo_producto, producto, detalle, precio],
    () => {
      db.all('SELECT * FROM producto', [], (err, rows) => {
        res.render('producto', { 
          title: 'Productos', 
          productos: rows || [] 
        });
      });
    }
  );
});

// API búsqueda por código (para facturador)
router.get('/api/:codigo', (req, res) => {
  const codigo = req.params.codigo;
  db.get('SELECT * FROM producto WHERE codigo_producto = ?', [codigo], (err, row) => {
    res.json(row || {});
  });
});

module.exports = router;