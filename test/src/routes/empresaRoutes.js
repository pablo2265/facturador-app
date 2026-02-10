const express = require('express');
const router = express.Router();
const { db } = require('../config/db');

// GET listado de empresas
router.get('/', (req, res) => {
  db.all('SELECT * FROM empresa', [], (err, rows) => {
    res.render('empresa', { 
      title: 'Empresas', 
      empresas: rows || [] 
    });
  });
});

// POST nueva empresa
router.post('/', (req, res) => {
  const { id_empresa, empresa, direccion, telefono, codigo_producto } = req.body;
  db.run(
    'INSERT INTO empresa (id_empresa, empresa, direccion, telefono, codigo_producto) VALUES (?, ?, ?, ?, ?)',
    [id_empresa, empresa, direccion, telefono, codigo_producto],
    () => {
      db.all('SELECT * FROM empresa', [], (err, rows) => {
        res.render('empresa', { title: 'Empresas', empresas: rows || [] });
      });
    }
  );
});

// API búsqueda por id (para facturador)
router.get('/api/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM empresa WHERE id_empresa = ?', [id], (err, row) => {
    res.json(row || {});
  });
});

module.exports = router;