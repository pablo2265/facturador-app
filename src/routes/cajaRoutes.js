const express = require('express');
const router = express.Router();
const { db } = require('../config/db');
const moment = require('moment');
const { validarMonto } = require('../utils/validators');
const { ApiError } = require('../middleware/errorHandler');

// GET /caja → muestra Caja del día con Abertura, Depósitos y Cierre
router.get('/', (req, res) => {
  const hoy = moment().format('YYYY-MM-DD');
  
  // Obtener abertura del día
  db.get(`
    SELECT valor FROM cuenta 
    WHERE fecha = ? AND movimiento = 'abertura' 
    LIMIT 1
  `, [hoy], (err1, abertura) => {
    const montoAbertura = abertura?.valor || 0;
    
    // Obtener suma de créditos (débitos, que son ingresos)
    db.get(`
      SELECT SUM(valor) as creditos FROM cuenta 
      WHERE fecha = ? AND movimiento = 'debito'
    `, [hoy], (err2, creditoRow) => {
      const montoCreditos = creditoRow?.creditos || 0;
      
      // Obtener depósitos del día
      db.all(`
        SELECT valor FROM cuenta 
        WHERE fecha = ? AND movimiento = 'deposito'
        ORDER BY rowid DESC
      `, [hoy], (err3, depositos) => {
        
        // Obtener cierre del día (si existe)
        db.get(`
          SELECT valor FROM cuenta 
          WHERE fecha = ? AND movimiento = 'cierre'
          LIMIT 1
        `, [hoy], (err4, cierre) => {
          
          const totalDepositos = (depositos || []).reduce((sum, d) => sum + d.valor, 0);
          const saldoCierre = montoAbertura + montoCreditos - totalDepositos;
          
          res.render('caja', {
            title: 'Caja',
            hoy: hoy,
            abertura: montoAbertura,
            creditos: montoCreditos,
            depositos: depositos || [],
            totalDepositos: totalDepositos,
            cierre: cierre?.valor || null,
            saldoCierre: saldoCierre
          });
        });
      });
    });
  });
});

// POST /caja/abertura → declarar abertura del día
router.post('/abertura', (req, res, next) => {
  try {
    const { monto } = req.body;
    
    // Validar monto
    const validacion = validarMonto(monto);
    if (!validacion.valid) {
      throw new ApiError(validacion.error, 400);
    }
    
    const fecha = moment().format('YYYY-MM-DD');
    
    db.run(
      `INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor)
       VALUES (?, 'CAJA', 'CAJA', 'abertura', ?)`,
      [fecha, validacion.value],
      (err) => {
        if (err) {
          console.error('Error al declarar abertura:', err);
          throw new ApiError('Error al declarar abertura', 500);
        }
        console.log('Abertura declarada:', validacion.value);
        res.json({ ok: true, message: 'Abertura registrada' });
      }
    );
  } catch (err) {
    next(err);
  }
});

// POST /caja/deposito → agregar depósito
router.post('/deposito', (req, res, next) => {
  try {
    const { monto } = req.body;
    
    // Validar monto
    const validacion = validarMonto(monto);
    if (!validacion.valid) {
      throw new ApiError(validacion.error, 400);
    }
    
    if (validacion.value <= 0) {
      throw new ApiError('Monto debe ser mayor a 0', 400);
    }
    
    const fecha = moment().format('YYYY-MM-DD');
    
    db.run(
      `INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor)
       VALUES (?, 'CAJA', 'CAJA', 'deposito', ?)`,
      [fecha, validacion.value],
      (err) => {
        if (err) {
          console.error('Error al registrar depósito:', err);
          throw new ApiError('Error al registrar depósito', 500);
        }
        console.log('Depósito registrado:', validacion.value);
        res.json({ ok: true, message: 'Depósito registrado' });
      }
    );
  } catch (err) {
    next(err);
  }
});

// POST /caja/cierre → declarar cierre del día
router.post('/cierre', (req, res, next) => {
  try {
    const { saldoCierre } = req.body;
    
    // Validar saldo de cierre
    const validacion = validarMonto(saldoCierre);
    if (!validacion.valid) {
      throw new ApiError(validacion.error, 400);
    }
    
    const fecha = moment().format('YYYY-MM-DD');
    
    db.run(
      `INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor)
       VALUES (?, 'CAJA', 'CAJA', 'cierre', ?)`,
      [fecha, validacion.value],
      (err) => {
        if (err) {
          console.error('Error al declarar cierre:', err);
          throw new ApiError('Error al declarar cierre', 500);
        }
        console.log('Cierre declarado - Saldo:', validacion.value);
        res.json({ ok: true, message: 'Cierre registrado' });
      }
    );
  } catch (err) {
    next(err);
  }
});

module.exports = router;