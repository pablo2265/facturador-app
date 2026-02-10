const express = require('express');
const router = express.Router();
const xlsx = require('xlsx');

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
  const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

  // Aquí podrías hacer la comparación con tus datos internos
  const resultado = `Archivo cargado con ${data.length} filas.`;

  res.render('comparador', { 
    title: 'Comparador', 
    resultado 
  });
});

module.exports = router;