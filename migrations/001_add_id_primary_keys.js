const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/facturador.db');
const db = new sqlite3.Database(dbPath);

console.log('🔄 Migrando base de datos: Agregar PK id y índices...\n');

// Función auxiliar para ejecutar SQL en serie
const runSequentially = (queries, index = 0) => {
  if (index >= queries.length) {
    console.log('\n✨ Migración completada exitosamente');
    db.close();
    process.exit(0);
  }

  const query = queries[index];
  db.run(query.sql, (err) => {
    if (err) {
      // Si es operación que puede fallar (renombres de tablas que can no existen), continuar
      if (query.ignoreFail) {
        console.log(`⚠️  ${query.name} (skipped - tabla no existe)`);
        runSequentially(queries, index + 1);
      } else {
        console.error(`❌ Error: ${query.name}`);
        console.error(err.message);
        db.close();
        process.exit(1);
      }
    } else {
      console.log(`✅ ${query.name}`);
      runSequentially(queries, index + 1);
    }
  });
};

// Lista de migraciones en orden
const queries = [
  {
    name: 'Renombrar prenota a prenota_old',
    sql: `ALTER TABLE prenota RENAME TO prenota_old;`,
    ignoreFail: true
  },
  {
    name: 'Renombrar factura a factura_old',
    sql: `ALTER TABLE factura RENAME TO factura_old;`,
    ignoreFail: true
  },
  {
    name: 'Renombrar cuenta a cuenta_old',
    sql: `ALTER TABLE cuenta RENAME TO cuenta_old;`,
    ignoreFail: true
  },
  {
    name: 'Crear tabla prenota con id PK',
    sql: `CREATE TABLE prenota (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero_factura TEXT,
      fecha TEXT,
      id_empresa TEXT,
      empresa TEXT,
      codigo_producto TEXT,
      producto TEXT,
      cantidad INTEGER,
      precio REAL,
      subtotal REAL,
      total REAL
    );`
  },
  {
    name: 'Crear tabla factura con id PK',
    sql: `CREATE TABLE factura (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero_factura TEXT,
      fecha TEXT,
      id_empresa TEXT,
      empresa TEXT,
      codigo_producto TEXT,
      producto TEXT,
      cantidad INTEGER,
      precio REAL,
      subtotal REAL,
      total REAL
    );`
  },
  {
    name: 'Crear tabla cuenta con id PK',
    sql: `CREATE TABLE cuenta (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha TEXT,
      id_empresa TEXT,
      empresa TEXT,
      movimiento TEXT,
      valor REAL
    );`
  },
  {
    name: 'Copiar datos a prenota',
    sql: `INSERT INTO prenota (numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total)
          SELECT numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total FROM prenota_old;`,
    ignoreFail: true
  },
  {
    name: 'Copiar datos a factura',
    sql: `INSERT INTO factura (numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total)
          SELECT numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total FROM factura_old;`,
    ignoreFail: true
  },
  {
    name: 'Copiar datos a cuenta',
    sql: `INSERT INTO cuenta (fecha, id_empresa, empresa, movimiento, valor)
          SELECT fecha, id_empresa, empresa, movimiento, valor FROM cuenta_old;`,
    ignoreFail: true
  },
  {
    name: 'Borrar tabla prenota_old',
    sql: `DROP TABLE IF EXISTS prenota_old;`
  },
  {
    name: 'Borrar tabla factura_old',
    sql: `DROP TABLE IF EXISTS factura_old;`
  },
  {
    name: 'Borrar tabla cuenta_old',
    sql: `DROP TABLE IF EXISTS cuenta_old;`
  },
  {
    name: 'Crear índice en factura.numero_factura',
    sql: `CREATE INDEX IF NOT EXISTS idx_factura_numero ON factura(numero_factura);`
  },
  {
    name: 'Crear índice en factura.id_empresa',
    sql: `CREATE INDEX IF NOT EXISTS idx_factura_empresa ON factura(id_empresa);`
  },
  {
    name: 'Crear índice en factura.fecha',
    sql: `CREATE INDEX IF NOT EXISTS idx_factura_fecha ON factura(fecha);`
  },
  {
    name: 'Crear índice en cuenta.id_empresa',
    sql: `CREATE INDEX IF NOT EXISTS idx_cuenta_empresa ON cuenta(id_empresa);`
  },
  {
    name: 'Crear índice en cuenta.fecha',
    sql: `CREATE INDEX IF NOT EXISTS idx_cuenta_fecha ON cuenta(fecha);`
  },
  {
    name: 'Crear índice en prenota.numero_factura',
    sql: `CREATE INDEX IF NOT EXISTS idx_prenota_numero ON prenota(numero_factura);`
  },
  {
    name: 'Crear índice en prenota.id_empresa',
    sql: `CREATE INDEX IF NOT EXISTS idx_prenota_empresa ON prenota(id_empresa);`
  }
];

runSequentially(queries);

// Timeout de seguridad
setTimeout(() => {
  console.error('\n⏱️  Timeout: Migración no completó a tiempo');
  db.close();
  process.exit(1);
}, 15000);

