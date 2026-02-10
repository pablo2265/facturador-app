/**
 * Middleware centralizado para manejo de errores
 */

// Error handler middleware
const errorHandler = (err, req, res, next) => {
  // Log del error
  console.error('[ERROR]', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Respuesta al cliente
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';
  const isDevelopment = process.env.NODE_ENV === 'development';

  res.status(statusCode).json({
    error: {
      message,
      ...(isDevelopment && { stack: err.stack })
    }
  });
};

// Custom error class
class ApiError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.timestamp = new Date().toISOString();
  }
}

// Validador de datos antes de procesar
const validarDatos = (schema) => {
  return (req, res, next) => {
    try {
      // schema debe ser una función que retorne { valid, error/value }
      const resultado = schema(req.body);
      if (!resultado.valid) {
        throw new ApiError(resultado.error || 'Datos inválidos', 400);
      }
      req.validatedData = resultado.value;
      next();
    } catch (err) {
      next(err);
    }
  };
};

module.exports = {
  errorHandler,
  ApiError,
  validarDatos
};
