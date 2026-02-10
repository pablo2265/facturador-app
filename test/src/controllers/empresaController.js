const express = require('express');
const router = express.Router();
const { db } = require('../config/db');

// GET: muestra formulario y lista de productos
router.get('/', (req, res) => {
  db.all('SELECT * FROM producto', [], (err, rows) => {
    if (err) {
      console.error('Error al consultar productos:', err.message);
      return res.render('producto', { title: 'Productos', productos: [] });
    }
    res.render('producto', { title: 'Productos', productos: rows });
  });
});

// POST: inserta nuevo producto
router.post('/', (req, res) => {
  let { producto, detalle, precio } = req.body;

  if (!producto || !precio) {
    console.error('Faltan campos obligatorios');
    return res.redirect('/producto');
  }

  // Normalizar decimales: reemplaza coma por punto y convierte a número
  precio = parseFloat(precio.replace(',', '.'));

  db.run(
    'INSERT INTO producto (producto, detalle, precio) VALUES (?, ?, ?)',
    [producto, detalle, precio],
    (err) => {
      if (err) {
        console.error('Error al insertar producto:', err.message);
      }
      res.redirect('/producto');
    }
  );
});

module.exports = router;