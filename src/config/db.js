const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// Definir las rutas a la base de datos y al archivo schema.sql
const dbPath = path.join(__dirname, '../../database/facturador.db');
const schemaPath = path.join(__dirname, '../../database/schema.sql');

// Crear la conexión a la base de datos
const db = new sqlite3.Database(dbPath);
const moment = require('moment');

const initDB = () => {
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema, (err) => {
    if (err) {
      console.error('Error al crear las tablas:', err.message);
    } else {
      console.log('Base de datos inicializada con éxito.');
      // Ejecutar migración de fechas antiguas (DD/MM/YYYY → YYYY-MM-DD)
      migrateDates();
    }
  });
};

function migrateDates() {
  // Migrar tabla prenota
  db.all("SELECT rowid, fecha FROM prenota", [], (err, rows) => {
    if (err) return;
    rows.forEach(r => {
      if (r.fecha && r.fecha.indexOf('/') !== -1) {
        const iso = moment(r.fecha, 'DD/MM/YYYY').format('YYYY-MM-DD');
        db.run("UPDATE prenota SET fecha = ? WHERE rowid = ?", [iso, r.rowid]);
      }
    });
  });

  // Migrar tabla factura
  db.all("SELECT rowid, fecha FROM factura", [], (err2, rows2) => {
    if (err2) return;
    rows2.forEach(r => {
      if (r.fecha && r.fecha.indexOf('/') !== -1) {
        const iso = moment(r.fecha, 'DD/MM/YYYY').format('YYYY-MM-DD');
        db.run("UPDATE factura SET fecha = ? WHERE rowid = ?", [iso, r.rowid]);
      }
    });
  });
}

module.exports = { db, initDB };