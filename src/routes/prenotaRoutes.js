const express = require('express');
const router = express.Router();
const { db } = require('../config/db');

// Listar todos los productos
router.get('/', (req, res) => {
  db.all('SELECT * FROM producto ORDER BY codigo_producto ASC', [], (err, rows) => {
    if (err) return res.status(500).send("Error al cargar productos");
    res.render('producto', { title: 'Productos', productos: rows || [] });
  });
});

// Crear nuevo producto
router.post('/', (req, res) => {
  const { producto, detalle, precio } = req.body;
  if (!producto || !precio) {
    return res.status(400).send("Producto y precio son obligatorios");
  }
  db.run(
    'INSERT INTO producto (producto, detalle, precio) VALUES (?, ?, ?)',
    [producto, detalle, precio],
    (err) => {
      if (err) return res.status(500).send("Error al guardar producto: " + err.message);
      res.redirect('/producto');
    }
  );
});

// Formulario de edición
router.get('/edit/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM producto WHERE codigo_producto = ?', [id], (err, row) => {
    if (err) return res.status(500).send("Error al buscar producto");
    res.render('editProducto', { title: 'Editar Producto', producto: row });
  });
});

// Actualizar producto
router.put('/:id', (req, res) => {
  const { producto, detalle, precio } = req.body;
  db.run(
    'UPDATE producto SET producto=?, detalle=?, precio=? WHERE codigo_producto=?',
    [producto, detalle, precio, req.params.id],
    (err) => {
      if (err) return res.status(500).send("Error al actualizar producto");
      res.redirect('/producto');
    }
  );
});

// Eliminar producto
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM producto WHERE codigo_producto=?', [req.params.id], (err) => {
    if (err) return res.status(500).send("Error al eliminar producto");
    res.redirect('/producto');
  });
});

module.exports = router;