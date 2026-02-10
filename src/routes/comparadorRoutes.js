const express = require('express');
const router = express.Router();
const xlsx = require('xlsx');
const { db } = require('../config/db');

// GET comparador
router.get('/', (req, res) => {
  res.render('comparador', {
    title: 'Comparador',
    resultado: null
  });
});

// POST subir Excel y comparar
router.post('/upload', (req, res) => {
  if (!req.files || !req.files.excel) {
    return res.render('comparador', {
      title: 'Comparador',
      resultado: 'No se subió archivo.'
    });
  }

  // Leer archivo Excel
  const workbook = xlsx.read(req.files.excel.data, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const patronOriginal = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

  // Normalizar montos desde Excel (usa "Monto-")
const patron = patronOriginal.map(p => ({
  empresa: p.Empresa,
  fecha: p.Fecha,
  monto: (() => {
    const raw = p['Monto-']; // 👈 columna exacta del Excel
    if (raw == null) return 0;
    if (typeof raw === 'number') return raw;
    // reemplaza coma por punto y elimina espacios
    return parseFloat(String(raw).trim().replace(',', '.'));
  })()
}));

  // Traer facturas del día
  db.all("SELECT fecha, total, id_empresa FROM factura WHERE fecha = DATE('now')", [], (err, facturas) => {
    if (err) {
      return res.render('comparador', {
        title: 'Comparador',
        resultado: 'Error al cargar facturas.'
      });
    }

    // Comparar patrón vs facturas
    const informe = patron.map(p => {
      const f = facturas.find(fac => fac.id_empresa == p.empresa);
      let accion = "Facturar";
      if (f) {
        if (p.monto == f.total) accion = "Nada hacer";
        else if (p.monto > f.total) accion = "Facturar";
        else if (p.monto < f.total) accion = "Cargar";
      }
      return {
        empresa: p.empresa,
        fechaPatron: p.fecha,
        montoPatron: p.monto,
        fechaFactura: f ? f.fecha : null,
        totalFactura: f ? f.total : null,
        accion
      };
    });

    // Renderizar con resultados
    res.render('comparador', {
      title: 'Comparador',
      resultado: informe
    });
  });
});

module.exports = router;