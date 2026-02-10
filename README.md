# 📊 Facturador - Sistema de Facturación y Cobranza

Sistema web de facturación profesional construido con **Node.js + Express + SQLite**.

---

## 🎯 Funcionalidades

✅ **Gestión de Empresas** - CRUD de clientes  
✅ **Catálogo de Productos** - Precios, descripciones  
✅ **Facturación** - Crear y cerrar ventas  
✅ **Reversión de Facturas** - Anular y generar movimiento inverso  
✅ **Cobranzas** - Registrar pagos de clientes  
✅ **Caja** - Apertura, depósitos, cierre de caja  
✅ **Reportes** - Movimientos, saldos por empresa  
✅ **Cuenta Corriente** - Historial de créditos/débitos  

---

## 🚀 Deployment en Render

### Pasos rápidos:

1. **Subir a GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy en Render**
   - Ve a https://render.com
   - Conecta tu repositorio de GitHub
   - Render detecta automáticamente que es Node.js
   - Click "Create Web Service"
   - Espera 2-3 minutos

3. **Compartir URL**
   ```
   https://tu-app-xxxxx.onrender.com
   ```

**Ver detalles:** Lee [INSTRUCCIONES-DEPLOY.md](./INSTRUCCIONES-DEPLOY.md)

---

## 💻 Desarrollo local

### Requisitos
- Node.js 22+
- npm 10+

### Instalación
```bash
npm install
npm start
```

Abre http://localhost:3000

### Scripts
- `npm start` - Inicia el servidor
- `npm test` - Ejecuta tests (Jest + Supertest)

---

## 📁 Estructura del proyecto

```
├── src/
│   ├── app.js                  # Configuración Express
│   ├── server.js               # Entry point
│   ├── config/db.js            # Conexión SQLite
│   ├── controllers/            # Lógica de negocio
│   ├── routes/                 # Rutas HTTP
│   ├── middleware/             # Error handler
│   ├── utils/                  # Validadores
│   └── views/                  # Templates EJS
├── database/
│   ├── schema.sql              # Definición de tablas
│   └── facturador.db           # Base de datos SQLite
├── public/                      # CSS, JS, imágenes
├── migrations/                  # Scripts de migración
├── test/                        # Tests unitarios
└── package.json
```

---

## 🔧 Configuración

### Variables de entorno

Crea un archivo `.env`:
```
PORT=3000
NODE_ENV=production
```

Ver `.env.example` para template.

---

## 📚 Endpoints principales

### Facturación
- **GET** `/facturador` - Vista principal
- **POST** `/facturador/agregarItem` - Agregar ítem a prenota
- **POST** `/facturador/cerrar` - Cerrar venta
- **POST** `/facturador/reversar/:numero` - Revertir factura

### Cobranzas
- **GET** `/cobranza` - Ver movimientos
- **POST** `/cobranza/registrar` - Registrar cobro
- **GET** `/cobranza/saldo?id_empresa=X` - Saldo real-time (JSON)

### Caja
- **POST** `/caja/abertura` - Abrir caja
- **POST** `/caja/deposito` - Registrar depósito
- **POST** `/caja/cierre` - Cerrar caja

### Reportes
- **GET** `/informes` - Resumen de ventas
- **GET** `/cuenta` - Movimientos de cuenta

---

## 🗄️ Base de datos

SQLite con tablas:
- `empresa` - Clientes
- `producto` - Catálogo
- `prenota` - Ítems en confección
- `factura` - Ventas cerradas
- `cuenta` - Movimientos financieros

---

## ✅ Tests

```bash
npm test
```

Cubre:
- Validación de entrada
- Endpoints API
- Reversión de facturas
- Saldos en tiempo real

---

## 📝 Versión

**1.0.0** - Febrero 2026

---

## 🤝 Soporte

¿Problemas? Revisa los logs en el servidor o contacta al desarrollador.

---

**Construido con ❤️ en Express.js**
