# Instrucciones rápidas para compartir la app

## 🎯 ¿Qué necesitas hacer?

### Opción A: Pasos manuales en Render (2 min)

1. **Sube a GitHub (si no lo haz hecho)**
   - Crea una carpeta en tu PC
   - Copia la carpeta `/Fabio` completa
   - Sube a GitHub: https://github.com/new
   - Nombre: `facturador-app`
   - Público o privado (tu elección)

2. **Deploy en Render**
   - Ve a https://render.com/dashboard
   - Click **"New +"** → **"Web Service"**
   - Conecta tu repo de GitHub
   - Render auto-detectará que es Node.js
   - Click **"Create Web Service"**
   - Espera 2-3 min (dirá "Live" en verde)

3. **Copia la URL** que te genera Render
   - Algo como: `https://facturador-app-abc123.onrender.com`
   - Envía esa URL a la otra persona

### Opción B: Automático con render.yaml
Ya creé el archivo `render.yaml`, Render lo detecta automáticamente.

---

## 📝 Checklist antes de hacer deploy

- [x] `package.json` actualizado con versión y node engine
- [x] `.env.example` creado
- [x] `.gitignore` configurado
- [x] `DEPLOY.md` listo con instrucciones
- [x] `render.yaml` para deploy automático

---

## 🚀 URL final para la otra persona

```
https://tu-proyecto-xxxxx.onrender.com
```

Eso es todo lo que necesita. Abre en navegador y listo.

---

## ⚠️ Límites del plan FREE de Render

| Función | Gratis | Pago |
|---------|--------|------|
| Acceso directo | ✅ | ✅ |
| Auto-sleep después de 15 min inactividad | ⚠️ | ✅ |
| Primer acceso tarda ~30 seg | ⚠️ | ✅ |
| BD SQLite persiste | ✅ | ✅ |
| Costo | $0 | $7/mes |

Si la otra persona accede todos los días, no hay problema (Render mantiene despierto).

---

## 🔄 Actualizaciones futuras

Cada vez que hagas cambios:
```bash
git add .
git commit -m "Cambios"
git push origin main
```
Render redeploy automático.

---

¿Necesitas ayuda con GitHub o Render?
