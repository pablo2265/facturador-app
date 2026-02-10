const express = require('express');
const router = express.Router();
const cobranzaController = require('../controllers/cobranzaController');

// ===============================
// Registrar cobranza
// ===============================
router.get('/', cobranzaController.verCobranza);
router.post('/', cobranzaController.registrarCobranza);

// ===============================
// Movimientos
// ===============================
router.get('/movimientos', cobranzaController.verMovimientos);

// ===============================
// Saldos clientes
// ===============================
router.get('/saldos', cobranzaController.verSaldosClientes);
// API JSON para saldo por empresa
router.get('/saldo', cobranzaController.getSaldoEmpresaAPI);

module.exports = router;