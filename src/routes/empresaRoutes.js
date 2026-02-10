const express = require('express');
const router = express.Router();
const empresaController = require('../controllers/empresaController');

// Rutas
router.get('/', empresaController.listarEmpresas);
router.post('/', empresaController.guardarEmpresa);
router.get('/edit/:id', empresaController.obtenerEmpresa);
router.post('/update', empresaController.actualizarEmpresa);
router.post('/:id', empresaController.eliminarEmpresa);

module.exports = router;