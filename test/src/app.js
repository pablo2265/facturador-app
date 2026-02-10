const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const fileUpload = require('express-fileupload');
const { db } = require('./config/db');

const app = express();

// Configuración de vistas EJS
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Middlewares
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(fileUpload());
app.use(express.static(path.join(__dirname, 'public')));

// Rutas

const empresaRoutes = require('./routes/empresaRoutes');
const productoRoutes = require('./routes/productoRoutes');
const facturadorRoutes = require('./routes/facturadorRoutes');
const cobranzaRoutes = require('./routes/cobranzaRoutes');
const cuentaRoutes = require('./routes/cuentaRoutes');
const informesRoutes = require('./routes/informesRoutes');
const comparadorRoutes = require('./routes/comparadorRoutes');


app.use('/empresa', empresaRoutes);
app.use('/producto', productoRoutes);
app.use('/facturador', facturadorRoutes);
app.use('/cobranza', cobranzaRoutes);
app.use('/cuenta', cuentaRoutes);
app.use('/informes', informesRoutes);
app.use('/comparador', comparadorRoutes);

// Página inicial
app.get('/', (req, res) => {
  res.render('index', { title: 'Inicio' });
});

// Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});