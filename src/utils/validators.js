/**
 * Validadores centralizados para entrada de datos
 */

// Validar monto (número positivo)
const validarMonto = (monto) => {
  if (!monto && monto !== 0) return { valid: false, error: 'Monto requerido' };
  const num = parseFloat(monto);
  if (isNaN(num)) return { valid: false, error: 'Monto debe ser número' };
  if (num < 0) return { valid: false, error: 'Monto no puede ser negativo' };
  return { valid: true, value: num };
};

// Validar cantidad (positivo, entero)
const validarCantidad = (cantidad) => {
  if (!cantidad && cantidad !== 0) return { valid: false, error: 'Cantidad requerida' };
  const num = parseInt(cantidad);
  if (isNaN(num)) return { valid: false, error: 'Cantidad debe ser número' };
  if (num <= 0) return { valid: false, error: 'Cantidad debe ser mayor a 0' };
  return { valid: true, value: num };
};

// Validar ID empresa
const validarIdEmpresa = (id) => {
  if (!id || id.trim() === '') return { valid: false, error: 'ID empresa requerido' };
  if (id.length > 50) return { valid: false, error: 'ID empresa muy largo' };
  return { valid: true, value: id.trim() };
};

// Validar código producto
const validarCodigoProducto = (codigo) => {
  if (!codigo && codigo !== 0) return { valid: false, error: 'Código producto requerido' };
  const num = parseInt(codigo);
  if (isNaN(num)) return { valid: false, error: 'Código debe ser número' };
  if (num <= 0) return { valid: false, error: 'Código debe ser mayor a 0' };
  return { valid: true, value: num };
};

// Validar email (opcional pero si viene, debe ser válido)
const validarEmail = (email) => {
  if (!email) return { valid: true, value: null };
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) return { valid: false, error: 'Email inválido' };
  return { valid: true, value: email.toLowerCase() };
};

// Validar teléfono (opcional)
const validarTelefono = (telefono) => {
  if (!telefono) return { valid: true, value: null };
  const cleaned = telefono.replace(/\D/g, '');
  if (cleaned.length < 7) return { valid: false, error: 'Teléfono muy corto' };
  return { valid: true, value: cleaned };
};

// Validar texto genérico
const validarTexto = (texto, minLen = 1, maxLen = 255) => {
  if (!texto || texto.trim() === '') return { valid: false, error: 'Campo requerido' };
  if (texto.length < minLen) return { valid: false, error: `Mínimo ${minLen} caracteres` };
  if (texto.length > maxLen) return { valid: false, error: `Máximo ${maxLen} caracteres` };
  return { valid: true, value: texto.trim() };
};

// Validar modo de facturación (p o g)
const validarModoFacturacion = (modo) => {
  if (!modo) return { valid: false, error: 'Modo requerido' };
  if (!['p', 'g'].includes(modo.toLowerCase())) {
    return { valid: false, error: 'Modo debe ser "p" o "g"' };
  }
  return { valid: true, value: modo.toLowerCase() };
};

// Validar objeto de item de factura
const validarItem = (item) => {
  const errors = [];
  
  const idEmp = validarIdEmpresa(item.id_empresa);
  if (!idEmp.valid) errors.push(idEmp.error);
  
  const cod = validarCodigoProducto(item.codigo_producto);
  if (!cod.valid) errors.push(cod.error);
  
  const cant = validarCantidad(item.cantidad);
  if (!cant.valid) errors.push(cant.error);
  
  const precio = validarMonto(item.precio);
  if (!precio.valid) errors.push(precio.error);
  
  if (errors.length > 0) {
    return { valid: false, errors };
  }
  
  return {
    valid: true,
    value: {
      id_empresa: idEmp.value,
      codigo_producto: cod.value,
      cantidad: cant.value,
      precio: precio.value
    }
  };
};

module.exports = {
  validarMonto,
  validarCantidad,
  validarIdEmpresa,
  validarCodigoProducto,
  validarEmail,
  validarTelefono,
  validarTexto,
  validarModoFacturacion,
  validarItem
};
