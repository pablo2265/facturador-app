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
    fecha TEXT,
    id_empresa TEXT,
    empresa TEXT,
    movimiento TEXT, -- 'debito' o 'credito'
    valor REAL
);