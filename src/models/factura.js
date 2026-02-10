const { db } = require('../config/db');

const Factura = {
  create: (data, callback) => {
    const sql = `INSERT INTO factura 
      (numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, [
      data.numero_factura, data.fecha, data.id_empresa, data.empresa,
      data.codigo_producto, data.producto, data.cantidad,
      data.precio, data.subtotal, data.total
    ], callback);
  },

  getAll: (callback) => {
    db.all(`SELECT * FROM factura`, [], callback);
  },

  getByEmpresa: (id_empresa, callback) => {
    db.all(`SELECT * FROM factura WHERE id_empresa = ?`, [id_empresa], callback);
  },

  getByFactura: (numero_factura, callback) => {
    db.all(`SELECT * FROM factura WHERE numero_factura = ?`, [numero_factura], callback);
  }
};

module.exports = Factura;