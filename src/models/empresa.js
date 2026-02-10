
const { db } = require('../config/db');

const Empresa = {
  create: (data, callback) => {
    const sql = `INSERT INTO empresa (id_empresa, empresa, direccion, telefono)
                 VALUES (?, ?, ?, ?)`;
    db.run(sql, [data.id_empresa, data.empresa, data.direccion, data.telefono], callback);
  },

  getAll: (callback) => {
    db.all(`SELECT * FROM empresa`, [], callback);
  },

  getById: (id, callback) => {
    db.get(`SELECT * FROM empresa WHERE id_empresa = ?`, [id], callback);
  },

  update: (data, callback) => {
    const sql = `UPDATE empresa SET empresa=?, direccion=?, telefono=? WHERE id_empresa=?`;
    db.run(sql, [data.empresa, data.direccion, data.telefono, data.id_empresa], callback);
  },

  delete: (id, callback) => {
    db.run(`DELETE FROM empresa WHERE id_empresa=?`, [id], callback);
  }
};

module.exports = Empresa;