const express = require('express');
const router = express.Router();
const controller = require('../controllers/facturadorController');

// Endpoints del facturador
router.get('/empresa', controller.buscarEmpresa);
router.get('/producto', controller.buscarProducto);
router.post('/item', controller.agregarItem);
router.post('/cerrar', controller.cerrarVenta);

// Reversar factura
router.post('/reversar/:numero_factura', controller.reversarFactura);

// Endpoint de diagnóstico
router.get('/diagnostico', controller.diagnostico);

// Vista principal del facturador
router.get('/', controller.vistaPrincipal);

module.exports = router;