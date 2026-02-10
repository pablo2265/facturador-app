const express = require('express');
const router = express.Router();
const { db } = require('../config/db');

// GET listado de productos ordenados
router.get('/', (req, res) => {
  db.all('SELECT * FROM producto ORDER BY producto ASC', [], (err, rows) => {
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

router.get('/edit/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM producto WHERE codigo_producto = ?', [id], (err, row) => {
    if (err) return res.status(500).send("Error al buscar producto");
    if (!row) return res.status(404).send("Producto no encontrado");
    res.render('editProducto', { title: 'Editar Producto', producto: row });
  });
});

module.exports = router;