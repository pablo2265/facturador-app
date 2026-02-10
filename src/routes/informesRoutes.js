const express = require('express');
const router = express.Router();
const { db } = require('../config/db');
const PDFDocument = require('pdfkit');
const informesController = require('../controllers/informesController');
const moment = require('moment');

// Helpers de fecha
function hoyISO() { return moment().format('YYYY-MM-DD'); }
function hoyUY() { return moment().format('DD/MM/YYYY'); }

// ENTRADA PRINCIPAL → redirige a notas (hoy por defecto)
router.get('/', (req, res) => {
  res.redirect('/informes/notas');
});

// GRID CON FILTROS + PAGINACIÓN
router.get('/notas', informesController.notas);


// GRID CON FILTROS + PAGINACIÓN
router.get('/notas', informesController.notas);

// PDF A4 – INFORME COMPLETO
router.get('/notas/pdf', (req, res) => {
  let { fecha, id_empresa } = req.query;
  const params = [];

  let fechaISO;
  if (fecha) {
    fechaISO = moment(fecha, 'YYYY-MM-DD').format('YYYY-MM-DD');
    params.push(fechaISO);
  }

  let sql = `SELECT * FROM factura WHERE 1=1`;
  if (fechaISO) sql += ` AND fecha = ?`;
  if (id_empresa) { sql += ` AND id_empresa = ?`; params.push(id_empresa); }

  sql += ` ORDER BY fecha DESC, numero_factura DESC`;

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).send("Error PDF");

    const doc = new PDFDocument({ size: 'A4', margin: 30 });
    res.setHeader('Content-Type', 'application/pdf');
    doc.pipe(res);

    doc.fontSize(14).text('INFORME DE FACTURAS – DETALLE COMPLETO', { align: 'center' });
    doc.moveDown();

    rows.forEach(r => {
      const fechaUY = moment(r.fecha, 'YYYY-MM-DD').format('DD/MM/YYYY');
      doc.fontSize(9).fillColor(r.movimiento === 'debito' ? 'red' : 'blue')
        .text(
          `${r.numero_factura} | ${fechaUY} | ${r.id_empresa} | ${r.empresa} | ${r.codigo_producto} | ${r.producto} | ${r.cantidad} | ${r.precio} | ${r.subtotal} | ${r.total}`
        )
        .fillColor('black');
    });

    doc.end();
  });
});

// TICKET TÉRMICO 57mm – 2° VÍA
router.get('/notas/:numero_factura/copia', (req, res) => {
  const { numero_factura } = req.params;

  db.all(`SELECT * FROM factura WHERE numero_factura = ?`, [numero_factura], (err, items) => {
    if (err || items.length === 0) return res.status(404).send("No encontrada");

    const cab = items[0];

    const doc = new PDFDocument({
      size: [162, 800], // 57mm térmico
      margins: { top: 10, bottom: 10, left: 5, right: 5 }
    });

    res.setHeader('Content-Type', 'application/pdf');
    doc.pipe(res);

    doc.fontSize(40).fillColor('gray').opacity(0.2)
      .text('SEGUNDA VIA', 10, 200, { width: 150, align: 'center' })
      .opacity(1).fillColor('black');

    doc.fontSize(10).text(`TICKET 5.7`);
    doc.text(`Factura: ${cab.numero_factura}`);
    doc.text(`Empresa: ${cab.empresa}`);
    doc.text(`Fecha: ${moment(cab.fecha, 'YYYY-MM-DD').format('DD/MM/YYYY')}`);
    doc.moveDown();

    let total = 0;
    items.forEach(p => {
      total += p.subtotal;
      doc.fontSize(9).fillColor(p.movimiento === 'debito' ? 'red' : 'blue')
        .text(`${p.producto}  ${p.cantidad} x ${p.precio} = ${p.subtotal}`)
        .fillColor('black');
    });

    doc.moveDown();
    doc.fontSize(10).text(`TOTAL: ${total}`, { align: 'right' });

    doc.end();
  });
});

module.exports = router;