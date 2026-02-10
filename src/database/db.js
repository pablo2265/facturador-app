const moment = require('moment');

// Ejemplo: fecha actual en formato DD/MM/YY
const fechaUY = moment().format('DD/MM/YY');

db.run(
  'INSERT INTO factura (numero_factura, fecha, id_empresa, empresa, codigo_producto, producto, cantidad, precio, subtotal, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ['F001', fechaUY, 'E001', 'Empresa X', 'P001', 'Producto A', 2, 100, 200, 200],
  (err) => {
    if (err) console.error(err.message);
    else console.log('Factura insertada con fecha estilo uruguayo');
  }
);