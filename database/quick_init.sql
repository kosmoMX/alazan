-- =====================================================
-- SISTEMA ALAZÁN - INICIALIZACIÓN RÁPIDA
-- =====================================================
-- Ejecutar en SQL Editor de Supabase
-- =====================================================

-- Función auxiliar
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 1. Roles
CREATE TABLE IF NOT EXISTS roles (
    id BIGSERIAL PRIMARY KEY,
    nombre_rol VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    permisos_json JSONB DEFAULT '{}',
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id BIGSERIAL PRIMARY KEY,
    auth_user_id UUID,
    nombre_completo VARCHAR(200) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    rol_id BIGINT REFERENCES roles(id) ON DELETE SET NULL,
    departamento VARCHAR(50),
    telefono VARCHAR(20),
    activo BOOLEAN DEFAULT true,
    fecha_registro TIMESTAMPTZ DEFAULT NOW(),
    ultimo_acceso TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Granos
CREATE TABLE IF NOT EXISTS granos_catalogo (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    variedad VARCHAR(100),
    unidad_medida VARCHAR(10) DEFAULT 'TON',
    requiere_analisis BOOLEAN DEFAULT true,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Calibres
CREATE TABLE IF NOT EXISTS calibres_catalogo (
    id BIGSERIAL PRIMARY KEY,
    calibre_mm INTEGER NOT NULL UNIQUE,
    descripcion VARCHAR(100),
    descuento_default_kg_ton NUMERIC(10,2) DEFAULT 0,
    clasificacion VARCHAR(20),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Orígenes
CREATE TABLE IF NOT EXISTS origenes_catalogo (
    id BIGSERIAL PRIMARY KEY,
    municipio VARCHAR(150) NOT NULL,
    estado VARCHAR(100) NOT NULL,
    region VARCHAR(100),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Bancos
CREATE TABLE IF NOT EXISTS bancos_catalogo (
    id BIGSERIAL PRIMARY KEY,
    nombre_banco VARCHAR(150) NOT NULL,
    codigo_banco VARCHAR(10),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Bodegas
CREATE TABLE IF NOT EXISTS bodegas_silos_catalogo (
    id BIGSERIAL PRIMARY KEY,
    nombre_bodega VARCHAR(150) NOT NULL,
    numero_silo VARCHAR(50),
    capacidad_ton NUMERIC(10,2),
    ubicacion VARCHAR(200),
    tipo_grano_permitido VARCHAR(100),
    ocupacion_actual_ton NUMERIC(10,2) DEFAULT 0,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Productores
CREATE TABLE IF NOT EXISTS productores (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    rfc VARCHAR(13) UNIQUE,
    correo VARCHAR(150),
    origen_id BIGINT REFERENCES origenes_catalogo(id) ON DELETE SET NULL,
    origen VARCHAR(150),
    municipio VARCHAR(150),
    tipo_persona VARCHAR(20),
    atiende VARCHAR(200),
    contacto_adicional_nombre VARCHAR(200),
    contacto_adicional_correo VARCHAR(150),
    contacto_adicional_telefono VARCHAR(20),
    banco_id BIGINT REFERENCES bancos_catalogo(id) ON DELETE SET NULL,
    cuenta_clabe VARCHAR(18),
    fecha_registro TIMESTAMPTZ DEFAULT NOW(),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Báscula
CREATE TABLE IF NOT EXISTS bascula_recepciones (
    id BIGSERIAL PRIMARY KEY,
    ticket_numero VARCHAR(50) NOT NULL UNIQUE,
    fecha_hora TIMESTAMPTZ DEFAULT NOW(),
    productor_id BIGINT REFERENCES productores(id) ON DELETE SET NULL,
    productor_nombre VARCHAR(255),
    telefono VARCHAR(20),
    t_productor VARCHAR(20),
    comprador VARCHAR(200),
    origen VARCHAR(150),
    tipo_grano VARCHAR(100),
    peso_bruto_kg NUMERIC(12,2) NOT NULL,
    tara_kg NUMERIC(12,2) NOT NULL,
    peso_neto_kg NUMERIC(12,2) GENERATED ALWAYS AS (peso_bruto_kg - tara_kg) STORED,
    camion_placas VARCHAR(20),
    operador_nombre VARCHAR(200),
    usuario_registro_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'PENDIENTE_ANALISIS',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Análisis
CREATE TABLE IF NOT EXISTS analisis_calidad (
    id BIGSERIAL PRIMARY KEY,
    ticket_numero VARCHAR(50) NOT NULL,
    bascula_id BIGINT REFERENCES bascula_recepciones(id) ON DELETE CASCADE,
    calibre VARCHAR(20),
    humedad NUMERIC(5,2),
    impurezas NUMERIC(5,2),
    r1_danado_insecto NUMERIC(5,2),
    r2_quebrado NUMERIC(5,2),
    r2_manchado NUMERIC(5,2),
    r2_arrugado NUMERIC(5,2),
    r2_cristalizado NUMERIC(5,2),
    r2_germinado NUMERIC(5,2),
    r2_danado_mecanico NUMERIC(5,2),
    r2_inmaduro NUMERIC(5,2),
    r2_tierra NUMERIC(5,2),
    suma_r2 NUMERIC(5,2),
    total_danos NUMERIC(5,2),
    exportacion NUMERIC(5,2),
    analista_usuario_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_analisis TIMESTAMPTZ DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'PENDIENTE',
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Precios
CREATE TABLE IF NOT EXISTS precios_configuracion (
    id BIGSERIAL PRIMARY KEY,
    fecha_vigencia_inicio DATE NOT NULL,
    fecha_vigencia_fin DATE,
    precio_base_usd_ton NUMERIC(12,2) NOT NULL,
    tipo_cambio_fix NUMERIC(10,4) NOT NULL,
    precio_base_mxn_ton NUMERIC(12,2),
    calibre_12mm_descuento NUMERIC(10,2) DEFAULT 0,
    calibre_11mm_descuento NUMERIC(10,2) DEFAULT 0,
    calibre_10mm_descuento NUMERIC(10,2) DEFAULT 0,
    calibre_9mm_descuento NUMERIC(10,2) DEFAULT 0,
    calibre_8mm_descuento NUMERIC(10,2) DEFAULT 0,
    calibre_7mm_descuento NUMERIC(10,2) DEFAULT 0,
    usuario_registro_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_registro TIMESTAMPTZ DEFAULT NOW(),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Boletas
CREATE TABLE IF NOT EXISTS boletas (
    id BIGSERIAL PRIMARY KEY,
    folio VARCHAR(50) NOT NULL UNIQUE,
    ticket_numero VARCHAR(50),
    bascula_id BIGINT REFERENCES bascula_recepciones(id) ON DELETE SET NULL,
    analisis_id BIGINT REFERENCES analisis_calidad(id) ON DELETE SET NULL,
    fecha_hora TIMESTAMPTZ DEFAULT NOW(),
    productor VARCHAR(255),
    telefono VARCHAR(20),
    t_productor VARCHAR(20),
    comprador VARCHAR(200),
    origen VARCHAR(150),
    calibre VARCHAR(20),
    humedad NUMERIC(5,2),
    peso_bruto NUMERIC(12,2),
    tara NUMERIC(12,2),
    peso_neto NUMERIC(12,2),
    precio_base_usd NUMERIC(12,2),
    tipo_cambio NUMERIC(10,4),
    precio_mxn NUMERIC(12,2),
    descuento_kg_ton NUMERIC(10,2),
    kg_a_liquidar NUMERIC(12,2),
    importe_total NUMERIC(15,2),
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Preliquidaciones
CREATE TABLE IF NOT EXISTS preliquidaciones (
    id BIGSERIAL PRIMARY KEY,
    ticket_numero VARCHAR(50),
    bascula_id BIGINT REFERENCES bascula_recepciones(id) ON DELETE SET NULL,
    productor_id BIGINT REFERENCES productores(id) ON DELETE SET NULL,
    fecha_preliquidacion TIMESTAMPTZ DEFAULT NOW(),
    kg_neto_recibido NUMERIC(12,2),
    calibre VARCHAR(20),
    precio_base_mxn_ton NUMERIC(12,2),
    descuento_kg_ton NUMERIC(10,2),
    kg_a_liquidar NUMERIC(12,2),
    precio_final_mxn_ton NUMERIC(12,2),
    importe_total NUMERIC(15,2),
    anticipos NUMERIC(15,2) DEFAULT 0,
    saldo_pendiente NUMERIC(15,2),
    status VARCHAR(50) DEFAULT 'PENDIENTE',
    aprobado_por_usuario_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_aprobacion TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Volcado
CREATE TABLE IF NOT EXISTS volcado_bodega (
    id BIGSERIAL PRIMARY KEY,
    ticket_numero VARCHAR(50),
    bascula_id BIGINT REFERENCES bascula_recepciones(id) ON DELETE SET NULL,
    fecha_hora_volcado TIMESTAMPTZ DEFAULT NOW(),
    bodega_id BIGINT REFERENCES bodegas_silos_catalogo(id) ON DELETE SET NULL,
    bodega_ubicacion VARCHAR(150),
    silo_numero VARCHAR(50),
    calibre VARCHAR(20),
    kg_volcados NUMERIC(12,2),
    operador_volcado VARCHAR(200),
    supervisor_volcado VARCHAR(200),
    temperatura_grano NUMERIC(5,2),
    humedad_verificacion NUMERIC(5,2),
    observaciones TEXT,
    status VARCHAR(50) DEFAULT 'EN_PROCESO',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. Entregas Agrupadas
CREATE TABLE IF NOT EXISTS entregas_agrupadas (
    id BIGSERIAL PRIMARY KEY,
    productor_id BIGINT REFERENCES productores(id) ON DELETE SET NULL,
    tickets_agrupados JSONB DEFAULT '[]',
    kg_total NUMERIC(12,2),
    importe_total_estimado NUMERIC(15,2),
    fecha_agrupacion TIMESTAMPTZ DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'PENDIENTE',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. Facturación
CREATE TABLE IF NOT EXISTS facturacion_recepciones (
    id BIGSERIAL PRIMARY KEY,
    entrega_agrupada_id BIGINT REFERENCES entregas_agrupadas(id) ON DELETE SET NULL,
    productor_id BIGINT REFERENCES productores(id) ON DELETE SET NULL,
    fecha_recepcion TIMESTAMPTZ DEFAULT NOW(),
    rfc_productor VARCHAR(13),
    xml_factura_path TEXT,
    importe_factura NUMERIC(15,2),
    kg_total_entregados NUMERIC(12,2),
    precio_promedio NUMERIC(12,2),
    tiene_documentos BOOLEAN DEFAULT false,
    tiene_factura_xml BOOLEAN DEFAULT false,
    status VARCHAR(50) DEFAULT 'PENDIENTE_DOCUMENTOS',
    usuario_registro_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. Documentos
CREATE TABLE IF NOT EXISTS documentos_expediente (
    id BIGSERIAL PRIMARY KEY,
    productor_id BIGINT REFERENCES productores(id) ON DELETE CASCADE,
    facturacion_id BIGINT REFERENCES facturacion_recepciones(id) ON DELETE CASCADE,
    tipo_documento VARCHAR(50),
    archivo_path TEXT,
    fecha_documento DATE,
    fecha_vencimiento DATE,
    vigente BOOLEAN DEFAULT true,
    usuario_registro_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. Solicitudes de Pago
CREATE TABLE IF NOT EXISTS solicitudes_pago (
    id BIGSERIAL PRIMARY KEY,
    facturacion_id BIGINT REFERENCES facturacion_recepciones(id) ON DELETE SET NULL,
    productor_id BIGINT REFERENCES productores(id) ON DELETE SET NULL,
    fecha_solicitud TIMESTAMPTZ DEFAULT NOW(),
    monto_solicitado NUMERIC(15,2) NOT NULL,
    banco_id BIGINT REFERENCES bancos_catalogo(id) ON DELETE SET NULL,
    metodo_pago VARCHAR(30),
    cuenta_clabe VARCHAR(18),
    referencia_pago VARCHAR(100),
    status VARCHAR(50) DEFAULT 'PENDIENTE',
    fecha_pago TIMESTAMPTZ,
    comprobante_pago_path TEXT,
    aprobado_por_usuario_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- DATOS INICIALES
INSERT INTO roles (nombre_rol, descripcion, permisos_json) VALUES
('ADMIN', 'Administrador', '{"all": true}'),
('OPERADOR_BASCULA', 'Báscula', '{"bascula": true}'),
('ANALISTA_LABORATORIO', 'Laboratorio', '{"analisis": true}'),
('CONTADOR', 'Contador', '{"facturacion": true}'),
('TESORERO', 'Tesorero', '{"pagos": true}')
ON CONFLICT (nombre_rol) DO NOTHING;

INSERT INTO calibres_catalogo (calibre_mm, descripcion, descuento_default_kg_ton, clasificacion) VALUES
(12, 'Calibre 12mm', 0, 'EXPORTACION'),
(11, 'Calibre 11mm', 20, 'EXPORTACION'),
(10, 'Calibre 10mm', 40, 'EXPORTACION'),
(9, 'Calibre 9mm', 60, 'NACIONAL'),
(8, 'Calibre 8mm', 80, 'NACIONAL'),
(7, 'Calibre 7mm', 100, 'NACIONAL')
ON CONFLICT (calibre_mm) DO NOTHING;

INSERT INTO granos_catalogo (nombre, variedad, unidad_medida, requiere_analisis) VALUES
('GARBANZO', 'Blanco Sinaloa', 'TON', true),
('MAIZ', 'Amarillo', 'TON', false)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO bancos_catalogo (nombre_banco, codigo_banco) VALUES
('BBVA', '012'),
('Banamex', '002'),
('Santander', '014'),
('Banorte', '072'),
('HSBC', '021')
ON CONFLICT DO NOTHING;

-- Verificar
SELECT 'Tablas creadas correctamente' AS resultado,
       COUNT(*) AS total_tablas
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE';
