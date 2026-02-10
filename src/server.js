const app = require('./app');

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0'; // Permitir conexiones remotas

app.listen(PORT, HOST, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📡 Accesible desde: http://0.0.0.0:${PORT}`);
});

module.exports = app;
