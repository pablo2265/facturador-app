const { db } = require('../config/db');

const Cuenta = {
  create: (data, callback) => {
    const sql = `INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor)
                 VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [
      data.fecha, data.id_empresa, data.empresa, data.movimiento, data.valor
    ], callback);
  },

  getAll: (callback) => {
    db.all(`SELECT * FROM cuenta`, [], callback);
  },

  getByEmpresa: (id_empresa, callback) => {
    db.all(`SELECT * FROM cuenta WHERE id_empresa = ?`, [id_empresa], callback);
  },

  getUltimosMovimientos: (id_empresa, limit, callback) => {
    db.all(`SELECT * FROM cuenta WHERE id_empresa = ? ORDER BY fecha DESC LIMIT ?`,
      [id_empresa, limit], callback);
  },

  getEmpresasConSaldo: (callback) => {
    const sql = `
      SELECT id_empresa, empresa, SUM(
        CASE WHEN movimiento = 'debito' THEN -valor ELSE valor END
      ) AS saldo
      FROM cuenta
      GROUP BY id_empresa, empresa
      HAVING saldo != 0
    `;
    db.all(sql, [], callback);
  }
};

module.exports = Cuenta;