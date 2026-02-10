-- EMPRESA
CREATE TABLE IF NOT EXISTS empresa (
    id_empresa TEXT PRIMARY KEY,
    empresa TEXT NOT NULL,
    direccion TEXT,
    telefono TEXT
);

-- PRODUCTO
CREATE TABLE IF NOT EXISTS producto (
    
    codigo_producto INTEGER PRIMARY KEY AUTOINCREMENT,
    producto TEXT NOT NULL,
    detalle TEXT,
    precio REAL NOT NULL
);

-- PRENOTA (fase de confección)
CREATE TABLE IF NOT EXISTS prenota (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero_factura TEXT,
    fecha TEXT,
    id_empresa TEXT,
    empresa TEXT,
    codigo_producto TEXT,
    producto TEXT,
    cantidad INTEGER,
    precio REAL,
    subtotal REAL,
    total REAL
);

-- FACTURA (nota cerrada)
CREATE TABLE IF NOT EXISTS factura (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero_factura TEXT,
    fecha TEXT,
    id_empresa TEXT,
    empresa TEXT,
    codigo_producto TEXT,
    producto TEXT,
    cantidad INTEGER,
    precio REAL,
    subtotal REAL,
    total REAL
);

-- CUENTA (movimientos financieros)
CREATE TABLE IF NOT EXISTS cuenta (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha TEXT,
    id_empresa TEXT,
    empresa TEXT,
    movimiento TEXT,
    valor REAL
);

-- ÍNDICES para mejorar performance
CREATE INDEX IF NOT EXISTS idx_factura_numero ON factura(numero_factura);
CREATE INDEX IF NOT EXISTS idx_factura_empresa ON factura(id_empresa);
CREATE INDEX IF NOT EXISTS idx_factura_fecha ON factura(fecha);
CREATE INDEX IF NOT EXISTS idx_cuenta_empresa ON cuenta(id_empresa);
CREATE INDEX IF NOT EXISTS idx_cuenta_fecha ON cuenta(fecha);
CREATE INDEX IF NOT EXISTS idx_prenota_numero ON prenota(numero_factura);
CREATE INDEX IF NOT EXISTS idx_prenota_empresa ON prenota(id_empresa);

-- SECUENCIA DE FACTURAS (contador por día)
CREATE TABLE IF NOT EXISTS factura_sequence (
    fecha TEXT PRIMARY KEY,
    correlativo INTEGER DEFAULT 0
);