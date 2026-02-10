const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const fileUpload = require('express-fileupload');
const { db } = require('./config/db');
const expressLayouts = require('express-ejs-layouts');
const methodOverride = require('method-override');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Configuración de vistas EJS
app.use(methodOverride('_method'));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout'); // usa views/layout.ejs como base

// Middlewares
app.use(fileUpload());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Rutas
const empresaRoutes = require('./routes/empresaRoutes');
const productoRoutes = require('./routes/productoRoutes');
const facturadorRoutes = require('./routes/facturadorRoutes');
const cobranzaRoutes = require('./routes/cobranzaRoutes');
const cuentaRoutes = require('./routes/cuentaRoutes');
const informesRoutes = require('./routes/informesRoutes');
const comparadorRoutes = require('./routes/comparadorRoutes');
const cajaRoutes = require('./routes/cajaRoutes');
const facturadorController = require('./controllers/facturadorController');

// 👉 esta línea es clave
app.post('/facturador/cerrar', facturadorController.cerrarVenta);
app.use('/empresa', empresaRoutes);
app.use('/producto', productoRoutes);
app.use('/facturador', facturadorRoutes);
app.use('/cuenta', cuentaRoutes);
app.use('/cobranza', require('./routes/cobranzaRoutes'));
app.use('/informes', informesRoutes);
app.use('/comparador', comparadorRoutes);
app.use('/caja', cajaRoutes);

// Página inicial
app.get('/', (req, res) => {
  res.render('index', { title: 'Inicio' });
});

// 🚨 Middleware de Error Handler (DEBE IR AL FINAL)
app.use(errorHandler);

module.exports = app;