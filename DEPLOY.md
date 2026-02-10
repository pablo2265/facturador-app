# 🚀 Desplegar en Render

## Pasos para llevar la app a producción:

### 1️⃣ Preparar GitHub (si no tienes)
```bash
# Crear repositorio en GitHub.com
# Subir tu código:
git init
git add .
git commit -m "Inicial: facturador app"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/facturador-app.git
git push -u origin main
```

### 2️⃣ Crear cuenta en Render
- Ve a https://render.com
- Regístrate con tu email
- Conecta tu GitHub (autoriza Render)

### 3️⃣ Deploy en 3 clicks
1. Click en **"New +"** → **"Web Service"**
2. Selecciona el repositorio `facturador-app`
3. Configuración automática:
   - **Name:** `facturador-app`
   - **Runtime:** Node
   - **Build:** `npm install`
   - **Start:** `npm start`
4. Click en **"Create Web Service"**

### 4️⃣ Esperar 2-3 minutos
- Verás el status "Building" → "Live" (verde)
- Tu URL será: `https://facturador-app-xxxxx.onrender.com`

### 5️⃣ Compartir la URL
Envía la URL a la otra persona:
```
https://facturador-app-xxxxx.onrender.com
```

---

## ℹ️ Notas importantes:

- **Base de datos:** SQLite se crea automáticamente en el servidor
- **Los datos persisten:** Render mantiene los archivos entre reinicios
- **Plan gratis:**
  - Inactividad después de 15 min → modo sleep
  - Primer acceso tarda 30 seg (despierta)
  - **Solución:** Actualizar a plan Pro ($7/mes) si necesitas acceso inmediato

## 🔧 Si necesitas actualizar el código:
```bash
# Haz cambios localmente
git add .
git commit -m "Descripción de cambios"
git push origin main
```
El deploy en Render se hace automático.

## 📱 Para usar desde otro dispositivo:
1. La otra persona abre en navegador:
   ```
   https://tu-url-render.onrender.com
   ```
2. Eso es todo! No necesita instalar nada.

---

**¿Problemas?** Mira los logs en el dashboard de Render (Build logs / Runtime logs)
