const { db } = require('../config/db');

const PreNota = {
  create: (data, callback) => {
    const sql = `INSERT INTO prenota 
      (numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, [
      data.numero_factura, data.fecha, data.id_empresa, data.empresa,
      data.codigo_producto, data.producto, data.cantidad,
      data.precio, data.subtotal, data.total
    ], callback);
  },

  getAll: (callback) => {
    db.all(`SELECT * FROM prenota`, [], callback);
  },

  getByFactura: (numero_factura, callback) => {
    db.all(`SELECT * FROM prenota WHERE numero_factura = ?`, [numero_factura], callback);
  },

  deleteByFactura: (numero_factura, callback) => {
    db.run(`DELETE FROM prenota WHERE numero_factura = ?`, [numero_factura], callback);
  }
};

module.exports = PreNota;