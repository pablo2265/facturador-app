const Producto = require('../models/producto');

// Crear producto desde formulario
exports.createProducto = (req, res) => {
  let { producto, detalle, precio } = req.body;

  if (!producto || !precio) {
    console.error('Faltan campos obligatorios');
    return res.redirect('/producto');
  }

  // Normalizar decimales
  precio = parseFloat(precio.replace(',', '.'));

  Producto.create({ producto, detalle, precio }, (err) => {
    if (err) {
      console.error('Error al crear producto:', err.message);
      return res.redirect('/producto');
    }
    res.redirect('/producto');
  });
};

// Obtener todos los productos y renderizar vista
exports.getProductos = (req, res) => {
  Producto.getAll((err, rows) => {
    if (err) {
      console.error('Error al consultar productos:', err.message);
      return res.render('producto', { title: 'Productos', productos: [] });
    }
    res.render('producto', { title: 'Productos', productos: rows });
  });
};

// Obtener producto por ID (modo API)
exports.getProductoById = (req, res) => {
  Producto.getById(req.params.codigo, (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row);
  });
};

// Actualizar producto (modo API)
exports.updateProducto = (req, res) => {
  Producto.update(req.body, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Producto actualizado con éxito' });
  });
};

// Eliminar producto (modo API)
exports.deleteProducto = (req, res) => {
  Producto.delete(req.params.codigo, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Producto eliminado con éxito' });
  });
};