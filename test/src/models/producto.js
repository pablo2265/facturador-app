const { db } = require('../config/db');

const Producto = {
  create: (data, callback) => {
    const sql = `INSERT INTO producto (producto, detalle, precio)
                 VALUES (?, ?, ?)`;
    db.run(sql, [data.producto, data.detalle, data.precio], callback);
  },

  getAll: (callback) => {
    db.all(`SELECT * FROM producto`, [], callback);
  },

  getById: (codigo, callback) => {
    db.get(`SELECT * FROM producto WHERE codigo_producto = ?`, [codigo], callback);
  },

  update: (data, callback) => {
    const sql = `UPDATE producto SET producto=?, detalle=?, precio=? WHERE codigo_producto=?`;
    db.run(sql, [data.producto, data.detalle, data.precio, data.codigo_producto], callback);
  },

  delete: (codigo, callback) => {
    db.run(`DELETE FROM producto WHERE codigo_producto=?`, [codigo], callback);
  }
};

module.exports = Producto;