const { db } = require('../config/db');

// Mostrar todas las empresas ordenadas
const listarEmpresas = (req, res) => {
  db.all('SELECT * FROM empresa ORDER BY empresa ASC', [], (err, rows) => {
    if (err) {
      console.error("Error al obtener empresas:", err.message);
      res.status(500).send("Error al obtener empresas");
    } else {
      res.render('empresa', { empresas: rows });
    }
  });
};

const guardarEmpresa = (req, res) => {
  const { id_empresa, empresa, direccion, telefono, setor } = req.body;
  db.run(
    `INSERT INTO empresa (id_empresa, empresa, setor, direccion, telefono)
     VALUES (?, ?, ?, ?, ?)`,
    [id_empresa, empresa, setor, direccion, telefono],
    (err) => {
      if (err) {
        console.error("Error al guardar empresa:", err.message);
        res.status(500).send("Error al guardar empresa");
      } else {
        res.redirect('/empresa');
      }
    }
  );
};

const obtenerEmpresa = (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM empresa WHERE id_empresa = ?', [id], (err, row) => {
    if (err) {
      console.error("Error al obtener empresa:", err.message);
      res.status(500).send("Error al obtener empresa");
    } else {
      res.render('empresa_edit', { empresa: row });
    }
  });
};

const actualizarEmpresa = (req, res) => {
  const { id_empresa, empresa, direccion, telefono, setor } = req.body;
  db.run(
    `UPDATE empresa SET empresa=?, setor=?, direccion=?, telefono=? WHERE id_empresa=?`,
    [empresa, setor, direccion, telefono, id_empresa],
    (err) => {
      if (err) {
        console.error("Error al actualizar empresa:", err.message);
        res.status(500).send("Error al actualizar empresa");
      } else {
        res.redirect('/empresa');
      }
    }
  );
};

const eliminarEmpresa = (req, res) => {
  const id = req.params.id;
  db.run('DELETE FROM empresa WHERE id_empresa=?', [id], (err) => {
    if (err) {
      console.error("Error al eliminar empresa:", err.message);
      res.status(500).send("Error al eliminar empresa");
    } else {
      res.redirect('/empresa');
    }
  });
};

module.exports = {
  listarEmpresas,
  guardarEmpresa,
  obtenerEmpresa,
  actualizarEmpresa,
  eliminarEmpresa
};