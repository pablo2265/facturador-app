const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database/facturador.db');
const db = new sqlite3.Database(dbPath);

console.log('🔄 Migrando base de datos...\n');

// Crear tabla factura_sequence si no existe
db.run(
  `CREATE TABLE IF NOT EXISTS factura_sequence (
     fecha TEXT PRIMARY KEY,
     correlativo INTEGER DEFAULT 0
   )`,
  (err) => {
    if (err) {
      console.error('❌ Error al crear tabla factura_sequence:', err);
      db.close();
      process.exit(1);
    }
    console.log('✅ Tabla factura_sequence creada/verificada');
    db.close();
    console.log('\n✨ Migración completada.');
    process.exit(0);
  }
);
