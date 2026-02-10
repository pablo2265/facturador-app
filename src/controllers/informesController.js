const moment = require('moment');
const { db } = require('../config/db');

exports.notas = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const offset = (page - 1) * limit;

  // Fecha en ISO (YYYY-MM-DD) para filtrar en la base
  const fechaISO = req.query.fecha || moment().format('YYYY-MM-DD');
  const fechaUY = moment(fechaISO, 'YYYY-MM-DD').format('DD/MM/YYYY');
  const id_empresa = req.query.id_empresa || '';
  const numero_factura = req.query.numero_factura || '';

  let where = ['fecha = ?'];
  let params = [fechaISO];

  if (numero_factura) {
    where.push('numero_factura LIKE ?');
    params.push(`%${numero_factura}%`);
  }

  if (id_empresa) {
    where.push('id_empresa LIKE ?');
    params.push(`%${id_empresa}%`);
  }

  const whereClause = 'WHERE ' + where.join(' AND ');

  const sql = `
    SELECT * FROM factura
    ${whereClause}
    ORDER BY fecha DESC, numero_factura DESC
    LIMIT ? OFFSET ?
  `;

  db.all(sql, [...params, limit, offset], (err, rows) => {
    if (err) {
      console.error('Error SQL:', err);
      console.error('SQL:', sql);
      console.error('Params:', [...params, limit, offset]);
      return res.status(500).send(`Error al cargar informes: ${err.message}`);
    }

    const registros = rows.map(r => ({
      ...r,
      fechaUY: moment(r.fecha, 'YYYY-MM-DD').format('DD/MM/YYYY')
    }));

    const countSql = `SELECT COUNT(*) AS total FROM factura ${whereClause}`;
    db.get(countSql, params, (err2, row) => {
      if (err2) {
        console.error('Error COUNT:', err2);
      }
      const totalPages = Math.max(1, Math.ceil((row?.total || 0) / limit));

      res.render('informes', {
        title: 'Informes – Notas',
        registros,
        page,
        totalPages,
        fechaISO,
        fecha: fechaUY,
        id_empresa,
        numero_factura
      });
    });
  });
};