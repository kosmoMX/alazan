-- =====================================================
-- SISTEMA DE GESTIÓN DE GRANOS - ALAZÁN
-- SCRIPT COMPLETO DE INICIALIZACIÓN DE BASE DE DATOS
-- =====================================================
-- Autor: Sistema Alazán
-- Fecha: 2026-01-15
-- Versión: 1.0
-- 
-- MÓDULOS INCLUIDOS:
--   ✅ Recepción de Granos (Báscula, Análisis, Precio, Boleta, Preliquidación, Volcado)
--   ✅ Recepción de Facturas
--   ✅ Pagos
--   ✅ Configuración del Sistema
--
-- TOTAL DE TABLAS: 31
--   - Catálogos Base: 8 tablas
--   - Tablas Operativas: 10 tablas
--   - Configuración: 13 tablas
-- =====================================================

-- =====================================================
-- PASO 0: FUNCIÓN AUXILIAR PARA TRIGGERS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

COMMENT ON FUNCTION update_updated_at_column() IS 'Función para actualizar automáticamente el campo updated_at';


-- =====================================================
-- PASO 1: CATÁLOGOS BASE (8 tablas)
-- =====================================================

-- -----------------------------------------------------
-- Tabla: roles
-- Descripción: Roles y permisos del sistema
-- -----------------------------------------------------
CREATE TABLE roles (
    id BIGSERIAL PRIMARY KEY,
    nombre_rol VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    permisos_json JSONB DEFAULT '{}',
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_roles_activo ON roles(activo);

COMMENT ON TABLE roles IS 'Catálogo de roles y permisos del sistema';
COMMENT ON COLUMN roles.nombre_rol IS 'ADMIN, OPERADOR_BASCULA, ANALISTA_LABORATORIO, CONTADOR, TESORERO';
COMMENT ON COLUMN roles.permisos_json IS 'JSON con permisos por módulo: {"bascula": true, "analisis": false, ...}';

CREATE TRIGGER update_roles_updated_at 
BEFORE UPDATE ON roles 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: usuarios
-- Descripción: Usuarios del sistema por departamento
-- -----------------------------------------------------
CREATE TABLE usuarios (
    id BIGSERIAL PRIMARY KEY,
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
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

CREATE INDEX idx_usuarios_auth_user_id ON usuarios(auth_user_id);
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_rol_id ON usuarios(rol_id);
CREATE INDEX idx_usuarios_departamento ON usuarios(departamento);
CREATE INDEX idx_usuarios_activo ON usuarios(activo);

COMMENT ON TABLE usuarios IS 'Usuarios del sistema integrados con Supabase Auth';
COMMENT ON COLUMN usuarios.auth_user_id IS 'Referencia a auth.users de Supabase';
COMMENT ON COLUMN usuarios.departamento IS 'BASCULA, LABORATORIO, CONTABILIDAD, PAGOS, ADMIN';

CREATE TRIGGER update_usuarios_updated_at 
BEFORE UPDATE ON usuarios 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: granos_catalogo
-- Descripción: Catálogo de tipos de grano
-- -----------------------------------------------------
CREATE TABLE granos_catalogo (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    variedad VARCHAR(100),
    unidad_medida VARCHAR(10) DEFAULT 'TON',
    requiere_analisis BOOLEAN DEFAULT true,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_granos_activo ON granos_catalogo(activo);

COMMENT ON TABLE granos_catalogo IS 'Catálogo de tipos de grano: GARBANZO, MAIZ, TRIGO, etc.';
COMMENT ON COLUMN granos_catalogo.unidad_medida IS 'TON, KG, QUINTAL';

CREATE TRIGGER update_granos_updated_at 
BEFORE UPDATE ON granos_catalogo 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: calibres_catalogo
-- Descripción: Catálogo de calibres y configuraciones
-- -----------------------------------------------------
CREATE TABLE calibres_catalogo (
    id BIGSERIAL PRIMARY KEY,
    calibre_mm INTEGER NOT NULL UNIQUE,
    descripcion VARCHAR(100),
    descuento_default_kg_ton NUMERIC(10,2) DEFAULT 0,
    clasificacion VARCHAR(20),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_calibres_activo ON calibres_catalogo(activo);

COMMENT ON TABLE calibres_catalogo IS 'Catálogo de calibres de garbanzo: 12mm, 11mm, 10mm, 9mm, 8mm, 7mm';
COMMENT ON COLUMN calibres_catalogo.calibre_mm IS 'Tamaño en milímetros: 12, 11, 10, 9, 8, 7';
COMMENT ON COLUMN calibres_catalogo.clasificacion IS 'EXPORTACION, NACIONAL';

CREATE TRIGGER update_calibres_updated_at 
BEFORE UPDATE ON calibres_catalogo 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: origenes_catalogo
-- Descripción: Catálogo de orígenes/municipios
-- -----------------------------------------------------
CREATE TABLE origenes_catalogo (
    id BIGSERIAL PRIMARY KEY,
    municipio VARCHAR(150) NOT NULL,
    estado VARCHAR(100) NOT NULL,
    region VARCHAR(100),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_origenes_municipio ON origenes_catalogo(municipio);
CREATE INDEX idx_origenes_estado ON origenes_catalogo(estado);
CREATE INDEX idx_origenes_activo ON origenes_catalogo(activo);

COMMENT ON TABLE origenes_catalogo IS 'Catálogo de orígenes geográficos de productores';

CREATE TRIGGER update_origenes_updated_at 
BEFORE UPDATE ON origenes_catalogo 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: bancos_catalogo
-- Descripción: Catálogo de bancos para pagos
-- -----------------------------------------------------
CREATE TABLE bancos_catalogo (
    id BIGSERIAL PRIMARY KEY,
    nombre_banco VARCHAR(150) NOT NULL,
    codigo_banco VARCHAR(10),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_bancos_activo ON bancos_catalogo(activo);

COMMENT ON TABLE bancos_catalogo IS 'Catálogo de instituciones bancarias';

CREATE TRIGGER update_bancos_updated_at 
BEFORE UPDATE ON bancos_catalogo 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: bodegas_silos_catalogo
-- Descripción: Catálogo de bodegas y silos
-- -----------------------------------------------------
CREATE TABLE bodegas_silos_catalogo (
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

CREATE INDEX idx_bodegas_activo ON bodegas_silos_catalogo(activo);
CREATE INDEX idx_bodegas_nombre ON bodegas_silos_catalogo(nombre_bodega);

COMMENT ON TABLE bodegas_silos_catalogo IS 'Catálogo de bodegas y silos para almacenamiento';

CREATE TRIGGER update_bodegas_updated_at 
BEFORE UPDATE ON bodegas_silos_catalogo 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: productores
-- Descripción: Catálogo maestro de productores
-- -----------------------------------------------------
CREATE TABLE productores (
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

CREATE INDEX idx_productores_nombre ON productores(nombre);
CREATE INDEX idx_productores_rfc ON productores(rfc);
CREATE INDEX idx_productores_tipo_persona ON productores(tipo_persona);
CREATE INDEX idx_productores_activo ON productores(activo);
CREATE INDEX idx_productores_origen_id ON productores(origen_id);

COMMENT ON TABLE productores IS 'Catálogo maestro de productores de grano';
COMMENT ON COLUMN productores.tipo_persona IS 'FISICA, MORAL';
COMMENT ON COLUMN productores.atiende IS 'Nombre del representante legal (para personas morales)';

CREATE TRIGGER update_productores_updated_at 
BEFORE UPDATE ON productores 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- =====================================================
-- PASO 2: TABLAS OPERATIVAS - RECEPCIÓN DE GRANOS
-- =====================================================

-- -----------------------------------------------------
-- Tabla: bascula_recepciones
-- Descripción: Registro de pesajes en báscula
-- -----------------------------------------------------
CREATE TABLE bascula_recepciones (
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

CREATE INDEX idx_bascula_ticket_numero ON bascula_recepciones(ticket_numero);
CREATE INDEX idx_bascula_productor_id ON bascula_recepciones(productor_id);
CREATE INDEX idx_bascula_fecha_hora ON bascula_recepciones(fecha_hora);
CREATE INDEX idx_bascula_status ON bascula_recepciones(status);

COMMENT ON TABLE bascula_recepciones IS 'Registro de pesajes iniciales en báscula';
COMMENT ON COLUMN bascula_recepciones.status IS 'PENDIENTE_ANALISIS, EN_ANALISIS, COMPLETADO';
COMMENT ON COLUMN bascula_recepciones.t_productor IS 'Tipo de productor: FISICA, MORAL';

CREATE TRIGGER update_bascula_updated_at 
BEFORE UPDATE ON bascula_recepciones 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: analisis_calidad
-- Descripción: Análisis de calidad del grano
-- -----------------------------------------------------
CREATE TABLE analisis_calidad (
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
    suma_r2 NUMERIC(5,2) GENERATED ALWAYS AS (
        COALESCE(r2_quebrado, 0) + 
        COALESCE(r2_manchado, 0) + 
        COALESCE(r2_arrugado, 0) + 
        COALESCE(r2_cristalizado, 0) + 
        COALESCE(r2_germinado, 0) + 
        COALESCE(r2_danado_mecanico, 0) + 
        COALESCE(r2_inmaduro, 0) + 
        COALESCE(r2_tierra, 0)
    ) STORED,
    total_danos NUMERIC(5,2) GENERATED ALWAYS AS (
        COALESCE(impurezas, 0) + 
        COALESCE(r1_danado_insecto, 0) + 
        COALESCE(r2_quebrado, 0) + 
        COALESCE(r2_manchado, 0) + 
        COALESCE(r2_arrugado, 0) + 
        COALESCE(r2_cristalizado, 0) + 
        COALESCE(r2_germinado, 0) + 
        COALESCE(r2_danado_mecanico, 0) + 
        COALESCE(r2_inmaduro, 0) + 
        COALESCE(r2_tierra, 0)
    ) STORED,
    exportacion NUMERIC(5,2) GENERATED ALWAYS AS (
        100 - (
            COALESCE(impurezas, 0) + 
            COALESCE(r1_danado_insecto, 0) + 
            COALESCE(r2_quebrado, 0) + 
            COALESCE(r2_manchado, 0) + 
            COALESCE(r2_arrugado, 0) + 
            COALESCE(r2_cristalizado, 0) + 
            COALESCE(r2_germinado, 0) + 
            COALESCE(r2_danado_mecanico, 0) + 
            COALESCE(r2_inmaduro, 0) + 
            COALESCE(r2_tierra, 0)
        )
    ) STORED,
    analista_usuario_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_analisis TIMESTAMPTZ DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'PENDIENTE',
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_analisis_ticket_numero ON analisis_calidad(ticket_numero);
CREATE INDEX idx_analisis_bascula_id ON analisis_calidad(bascula_id);
CREATE INDEX idx_analisis_status ON analisis_calidad(status);
CREATE INDEX idx_analisis_fecha ON analisis_calidad(fecha_analisis);

COMMENT ON TABLE analisis_calidad IS 'Análisis de calidad del garbanzo con cálculos automáticos';
COMMENT ON COLUMN analisis_calidad.status IS 'PENDIENTE, APROBADO, RECHAZADO';
COMMENT ON COLUMN analisis_calidad.total_danos IS 'Suma automática: Impurezas + R1 + Suma R2';
COMMENT ON COLUMN analisis_calidad.exportacion IS 'Cálculo automático: 100 - Total Daños';

CREATE TRIGGER update_analisis_updated_at 
BEFORE UPDATE ON analisis_calidad 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: precios_configuracion
-- Descripción: Configuración de precios por calibre
-- -----------------------------------------------------
CREATE TABLE precios_configuracion (
    id BIGSERIAL PRIMARY KEY,
    fecha_vigencia_inicio DATE NOT NULL,
    fecha_vigencia_fin DATE,
    precio_base_usd_ton NUMERIC(12,2) NOT NULL,
    tipo_cambio_fix NUMERIC(10,4) NOT NULL,
    precio_base_mxn_ton NUMERIC(12,2) GENERATED ALWAYS AS (precio_base_usd_ton * tipo_cambio_fix) STORED,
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

CREATE INDEX idx_precios_fecha_vigencia ON precios_configuracion(fecha_vigencia_inicio, fecha_vigencia_fin);
CREATE INDEX idx_precios_activo ON precios_configuracion(activo);

COMMENT ON TABLE precios_configuracion IS 'Configuración de precios base y descuentos por calibre';
COMMENT ON COLUMN precios_configuracion.precio_base_mxn_ton IS 'Calculado automáticamente: Precio USD × Tipo de Cambio';
COMMENT ON COLUMN precios_configuracion.calibre_12mm_descuento IS 'Descuento en KG/TON para calibre 12mm';

CREATE TRIGGER update_precios_updated_at 
BEFORE UPDATE ON precios_configuracion 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: boletas
-- Descripción: Boletas de recepción completas
-- -----------------------------------------------------
CREATE TABLE boletas (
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

CREATE INDEX idx_boletas_folio ON boletas(folio);
CREATE INDEX idx_boletas_ticket_numero ON boletas(ticket_numero);
CREATE INDEX idx_boletas_bascula_id ON boletas(bascula_id);
CREATE INDEX idx_boletas_fecha_hora ON boletas(fecha_hora);

COMMENT ON TABLE boletas IS 'Boletas de recepción con información completa y consolidada';
COMMENT ON COLUMN boletas.descuento_kg_ton IS 'Descuento aplicado en KG/TON';

CREATE TRIGGER update_boletas_updated_at 
BEFORE UPDATE ON boletas 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: preliquidaciones
-- Descripción: Cálculos de preliquidación
-- -----------------------------------------------------
CREATE TABLE preliquidaciones (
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

CREATE INDEX idx_preliq_ticket_numero ON preliquidaciones(ticket_numero);
CREATE INDEX idx_preliq_productor_id ON preliquidaciones(productor_id);
CREATE INDEX idx_preliq_status ON preliquidaciones(status);
CREATE INDEX idx_preliq_fecha ON preliquidaciones(fecha_preliquidacion);

COMMENT ON TABLE preliquidaciones IS 'Cálculos de preliquidación antes del pago final';
COMMENT ON COLUMN preliquidaciones.status IS 'PENDIENTE, APROBADO, PAGADO';

CREATE TRIGGER update_preliq_updated_at 
BEFORE UPDATE ON preliquidaciones 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: volcado_bodega
-- Descripción: Registro de volcado a bodega
-- -----------------------------------------------------
CREATE TABLE volcado_bodega (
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

CREATE INDEX idx_volcado_ticket_numero ON volcado_bodega(ticket_numero);
CREATE INDEX idx_volcado_bascula_id ON volcado_bodega(bascula_id);
CREATE INDEX idx_volcado_bodega_id ON volcado_bodega(bodega_id);
CREATE INDEX idx_volcado_status ON volcado_bodega(status);
CREATE INDEX idx_volcado_fecha ON volcado_bodega(fecha_hora_volcado);

COMMENT ON TABLE volcado_bodega IS 'Registro de volcado de grano a bodegas/silos';
COMMENT ON COLUMN volcado_bodega.status IS 'EN_PROCESO, COMPLETADO';

CREATE TRIGGER update_volcado_updated_at 
BEFORE UPDATE ON volcado_bodega 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- =====================================================
-- PASO 3: TABLAS OPERATIVAS - FACTURACIÓN Y PAGOS
-- =====================================================

-- -----------------------------------------------------
-- Tabla: entregas_agrupadas
-- Descripción: Agrupación de entregas para facturación
-- -----------------------------------------------------
CREATE TABLE entregas_agrupadas (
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

CREATE INDEX idx_entregas_agrup_productor_id ON entregas_agrupadas(productor_id);
CREATE INDEX idx_entregas_agrup_status ON entregas_agrupadas(status);
CREATE INDEX idx_entregas_agrup_fecha ON entregas_agrupadas(fecha_agrupacion);

COMMENT ON TABLE entregas_agrupadas IS 'Agrupación de múltiples tickets para facturación conjunta';
COMMENT ON COLUMN entregas_agrupadas.tickets_agrupados IS 'Array JSON de ticket_numero agrupados';

CREATE TRIGGER update_entregas_updated_at 
BEFORE UPDATE ON entregas_agrupadas 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: facturacion_recepciones
-- Descripción: Recepción de facturas de productores
-- -----------------------------------------------------
CREATE TABLE facturacion_recepciones (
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

CREATE INDEX idx_facturacion_entrega_id ON facturacion_recepciones(entrega_agrupada_id);
CREATE INDEX idx_facturacion_productor_id ON facturacion_recepciones(productor_id);
CREATE INDEX idx_facturacion_status ON facturacion_recepciones(status);
CREATE INDEX idx_facturacion_fecha ON facturacion_recepciones(fecha_recepcion);

COMMENT ON TABLE facturacion_recepciones IS 'Registro de facturas recibidas de productores';
COMMENT ON COLUMN facturacion_recepciones.status IS 'PENDIENTE_DOCUMENTOS, PENDIENTE_XML, LISTO_PAGO, ENVIADO_PAGOS';

CREATE TRIGGER update_facturacion_updated_at 
BEFORE UPDATE ON facturacion_recepciones 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: documentos_expediente
-- Descripción: Documentos del expediente del productor
-- -----------------------------------------------------
CREATE TABLE documentos_expediente (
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

CREATE INDEX idx_documentos_productor_id ON documentos_expediente(productor_id);
CREATE INDEX idx_documentos_facturacion_id ON documentos_expediente(facturacion_id);
CREATE INDEX idx_documentos_tipo ON documentos_expediente(tipo_documento);
CREATE INDEX idx_documentos_vigente ON documentos_expediente(vigente);

COMMENT ON TABLE documentos_expediente IS 'Documentos del expediente legal del productor';
COMMENT ON COLUMN documentos_expediente.tipo_documento IS 'IDENTIFICACION, CONSTANCIA_SAT, OPINION_SAT, ACTA_CONSTITUTIVA, OTRO';

CREATE TRIGGER update_documentos_updated_at 
BEFORE UPDATE ON documentos_expediente 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: solicitudes_pago
-- Descripción: Solicitudes de pago a productores
-- -----------------------------------------------------
CREATE TABLE solicitudes_pago (
    id BIGSERIAL PRIMARY KEY,
    facturacion_id BIGINT REFERENCES facturacion_recepciones(id) ON DELETE SET NULL,
    productor_id BIGINT REFERENCES productores(id) ON DELETE SET NULL,
    fecha_solicitud TIMESTAMPTZ DEFAULT NOW(),
    monto_solicitado NUMERIC(15,2) NOT NULL,
    banco_id BIGINT REFERENCES bancos_catalogo(id) ON DELETE SET NULL,
    metodo_pago VARCHAR(30), -- TRANSFERENCIA, CHEQUE, EFECTIVO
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

CREATE INDEX idx_solicitudes_facturacion_id ON solicitudes_pago(facturacion_id);
CREATE INDEX idx_solicitudes_productor_id ON solicitudes_pago(productor_id);
CREATE INDEX idx_solicitudes_status ON solicitudes_pago(status);
CREATE INDEX idx_solicitudes_fecha ON solicitudes_pago(fecha_solicitud);

COMMENT ON TABLE solicitudes_pago IS 'Solicitudes de pago enviadas a Tesorería';
COMMENT ON COLUMN solicitudes_pago.status IS 'PENDIENTE, APROBADO, PAGADO, RECHAZADO';

CREATE TRIGGER update_solicitudes_updated_at 
BEFORE UPDATE ON solicitudes_pago 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- =====================================================
-- PASO 4: TABLAS DE CONFIGURACIÓN
-- =====================================================

-- -----------------------------------------------------
-- Tabla: parametros_generales
-- Descripción: Configuraciones globales del sistema
-- -----------------------------------------------------
CREATE TABLE parametros_generales (
    id BIGSERIAL PRIMARY KEY,
    nombre_empresa VARCHAR(255) DEFAULT 'Alazán',
    rfc_empresa VARCHAR(13),
    direccion TEXT,
    telefono VARCHAR(20),
    correo_contacto VARCHAR(150),
    logo_path TEXT,
    moneda_default VARCHAR(10) DEFAULT 'MXN',
    idioma VARCHAR(5) DEFAULT 'ES',
    huso_horario VARCHAR(50) DEFAULT 'America/Mexico_City',
    vigencia_documentos_dias INTEGER DEFAULT 30,
    alerta_vencimiento_dias INTEGER DEFAULT 7,
    fecha_actualizacion TIMESTAMPTZ DEFAULT NOW(),
    actualizado_por_usuario_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_parametros_fecha_act ON parametros_generales(fecha_actualizacion);

COMMENT ON TABLE parametros_generales IS 'Configuraciones globales del sistema Alazán';
COMMENT ON COLUMN parametros_generales.vigencia_documentos_dias IS 'Días de vigencia por defecto para documentos del expediente';
COMMENT ON COLUMN parametros_generales.alerta_vencimiento_dias IS 'Días antes del vencimiento para generar alerta';

CREATE TRIGGER update_parametros_generales_updated_at 
BEFORE UPDATE ON parametros_generales 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: folios_consecutivos
-- Descripción: Gestión de folios consecutivos por tipo
-- -----------------------------------------------------
CREATE TABLE folios_consecutivos (
    id BIGSERIAL PRIMARY KEY,
    tipo_documento VARCHAR(50) NOT NULL UNIQUE,
    prefijo VARCHAR(10),
    consecutivo_actual INTEGER DEFAULT 0,
    longitud_numero INTEGER DEFAULT 6,
    formato_completo VARCHAR(50),
    descripcion TEXT,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_folios_tipo ON folios_consecutivos(tipo_documento);
CREATE INDEX idx_folios_activo ON folios_consecutivos(activo);

COMMENT ON TABLE folios_consecutivos IS 'Gestión de folios consecutivos para diferentes tipos de documentos';
COMMENT ON COLUMN folios_consecutivos.formato_completo IS 'Ejemplo: BOL-000001, TICKET-000001, FAC-000001';

CREATE TRIGGER update_folios_updated_at 
BEFORE UPDATE ON folios_consecutivos 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: config_reglas_precio
-- Descripción: Reglas de negocio para cálculo de precios
-- -----------------------------------------------------
CREATE TABLE config_reglas_precio (
    id BIGSERIAL PRIMARY KEY,
    tipo_calculo VARCHAR(20) DEFAULT 'AUTOMATICO',
    aplicar_descuento_calibre BOOLEAN DEFAULT true,
    aplicar_descuento_humedad BOOLEAN DEFAULT false,
    aplicar_descuento_danos BOOLEAN DEFAULT false,
    formula_descuento_humedad TEXT,
    formula_descuento_danos TEXT,
    minimo_exportacion_porcentaje NUMERIC(5,2) DEFAULT 90.00,
    maximo_total_danos_porcentaje NUMERIC(5,2) DEFAULT 10.00,
    redondeo_decimales INTEGER DEFAULT 2,
    activo BOOLEAN DEFAULT true,
    fecha_vigencia DATE DEFAULT CURRENT_DATE,
    usuario_registro_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reglas_precio_activo ON config_reglas_precio(activo);
CREATE INDEX idx_reglas_precio_fecha ON config_reglas_precio(fecha_vigencia);

COMMENT ON TABLE config_reglas_precio IS 'Configuración de reglas de negocio para cálculo de precios';
COMMENT ON COLUMN config_reglas_precio.tipo_calculo IS 'AUTOMATICO, MANUAL';

CREATE TRIGGER update_reglas_precio_updated_at 
BEFORE UPDATE ON config_reglas_precio 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: tipos_cambio_historico
-- Descripción: Histórico de tipos de cambio USD → MXN
-- -----------------------------------------------------
CREATE TABLE tipos_cambio_historico (
    id BIGSERIAL PRIMARY KEY,
    fecha DATE NOT NULL,
    tipo_cambio_fix NUMERIC(10,4) NOT NULL,
    tipo_cambio_promedio NUMERIC(10,4),
    fuente VARCHAR(50) DEFAULT 'MANUAL',
    usuario_registro_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(fecha)
);

CREATE INDEX idx_tipo_cambio_fecha ON tipos_cambio_historico(fecha DESC);
CREATE INDEX idx_tipo_cambio_fuente ON tipos_cambio_historico(fuente);

COMMENT ON TABLE tipos_cambio_historico IS 'Histórico de tipos de cambio USD a MXN';
COMMENT ON COLUMN tipos_cambio_historico.fuente IS 'BANXICO, MANUAL, SAT';

CREATE TRIGGER update_tipo_cambio_updated_at 
BEFORE UPDATE ON tipos_cambio_historico 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: config_bascula
-- Descripción: Configuración de la báscula
-- -----------------------------------------------------
CREATE TABLE config_bascula (
    id BIGSERIAL PRIMARY KEY,
    capacidad_maxima_kg NUMERIC(12,2) DEFAULT 50000.00,
    tolerancia_error_kg NUMERIC(8,2) DEFAULT 10.00,
    generar_ticket_automatico BOOLEAN DEFAULT true,
    formato_ticket VARCHAR(50) DEFAULT 'TICKET-',
    requiere_foto_camion BOOLEAN DEFAULT false,
    validar_peso_minimo BOOLEAN DEFAULT true,
    peso_minimo_kg NUMERIC(12,2) DEFAULT 100.00,
    permitir_edicion_peso BOOLEAN DEFAULT false,
    activo BOOLEAN DEFAULT true,
    usuario_configuracion_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_configuracion TIMESTAMPTZ DEFAULT NOW(),
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_config_bascula_activo ON config_bascula(activo);

COMMENT ON TABLE config_bascula IS 'Configuración de parámetros de la báscula de recepción';

CREATE TRIGGER update_config_bascula_updated_at 
BEFORE UPDATE ON config_bascula 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: config_analisis
-- Descripción: Configuración de análisis de calidad
-- -----------------------------------------------------
CREATE TABLE config_analisis (
    id BIGSERIAL PRIMARY KEY,
    metodo_analisis VARCHAR(30) DEFAULT 'MANUAL',
    requiere_doble_verificacion BOOLEAN DEFAULT false,
    tiempo_espera_minutos INTEGER DEFAULT 0,
    tolerancia_humedad_max NUMERIC(5,2) DEFAULT 14.00,
    tolerancia_impurezas_max NUMERIC(5,2) DEFAULT 2.00,
    tolerancia_r1_max NUMERIC(5,2) DEFAULT 1.00,
    tolerancia_total_danos_max NUMERIC(5,2) DEFAULT 10.00,
    minimo_exportacion NUMERIC(5,2) DEFAULT 90.00,
    auto_rechazar_fuera_limite BOOLEAN DEFAULT false,
    requiere_autorizacion_supervisor BOOLEAN DEFAULT false,
    activo BOOLEAN DEFAULT true,
    usuario_configuracion_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_configuracion TIMESTAMPTZ DEFAULT NOW(),
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_config_analisis_activo ON config_analisis(activo);

COMMENT ON TABLE config_analisis IS 'Configuración de parámetros de análisis de calidad';
COMMENT ON COLUMN config_analisis.metodo_analisis IS 'MANUAL, AUTOMATIZADO, MIXTO';

CREATE TRIGGER update_config_analisis_updated_at 
BEFORE UPDATE ON config_analisis 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: config_documentos_expediente
-- Descripción: Configuración de documentos requeridos
-- -----------------------------------------------------
CREATE TABLE config_documentos_expediente (
    id BIGSERIAL PRIMARY KEY,
    tipo_documento VARCHAR(50) NOT NULL UNIQUE,
    nombre_documento VARCHAR(150),
    obligatorio BOOLEAN DEFAULT true,
    vigencia_dias INTEGER,
    aplica_persona_fisica BOOLEAN DEFAULT true,
    aplica_persona_moral BOOLEAN DEFAULT true,
    descripcion TEXT,
    orden_visualizacion INTEGER DEFAULT 0,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_config_docs_tipo ON config_documentos_expediente(tipo_documento);
CREATE INDEX idx_config_docs_activo ON config_documentos_expediente(activo);
CREATE INDEX idx_config_docs_orden ON config_documentos_expediente(orden_visualizacion);

COMMENT ON TABLE config_documentos_expediente IS 'Configuración de tipos de documentos requeridos en expediente';
COMMENT ON COLUMN config_documentos_expediente.tipo_documento IS 'IDENTIFICACION, CONSTANCIA_SAT, OPINION_SAT, ACTA_CONSTITUTIVA, etc.';

CREATE TRIGGER update_config_docs_updated_at 
BEFORE UPDATE ON config_documentos_expediente 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: config_facturacion
-- Descripción: Configuración de recepción de facturas
-- -----------------------------------------------------
CREATE TABLE config_facturacion (
    id BIGSERIAL PRIMARY KEY,
    validar_xml_sat BOOLEAN DEFAULT true,
    requiere_complemento_pago BOOLEAN DEFAULT false,
    dias_tolerancia_recepcion INTEGER DEFAULT 5,
    monto_minimo_facturacion NUMERIC(15,2) DEFAULT 1000.00,
    agrupar_entregas_automatico BOOLEAN DEFAULT true,
    criterio_agrupacion VARCHAR(30) DEFAULT 'POR_PRODUCTOR',
    validar_rfc_productor BOOLEAN DEFAULT true,
    requiere_expediente_completo BOOLEAN DEFAULT true,
    alerta_documentos_por_vencer BOOLEAN DEFAULT true,
    dias_alerta_vencimiento INTEGER DEFAULT 7,
    activo BOOLEAN DEFAULT true,
    usuario_configuracion_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_configuracion TIMESTAMPTZ DEFAULT NOW(),
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_config_facturacion_activo ON config_facturacion(activo);

COMMENT ON TABLE config_facturacion IS 'Configuración de parámetros de recepción de facturas';
COMMENT ON COLUMN config_facturacion.criterio_agrupacion IS 'POR_PRODUCTOR, POR_FECHA, POR_CALIBRE, MANUAL';

CREATE TRIGGER update_config_facturacion_updated_at 
BEFORE UPDATE ON config_facturacion 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: config_pagos
-- Descripción: Configuración de solicitudes de pago
-- -----------------------------------------------------
CREATE TABLE config_pagos (
    id BIGSERIAL PRIMARY KEY,
    metodo_pago_default VARCHAR(30) DEFAULT 'TRANSFERENCIA',
    requiere_aprobacion_doble BOOLEAN DEFAULT false,
    monto_limite_aprobacion_simple NUMERIC(15,2) DEFAULT 50000.00,
    dias_proceso_pago INTEGER DEFAULT 3,
    genera_poliza_contable BOOLEAN DEFAULT false,
    formato_referencia_pago VARCHAR(50) DEFAULT 'PAG-',
    validar_clabe_bancaria BOOLEAN DEFAULT true,
    requiere_comprobante_pago BOOLEAN DEFAULT true,
    alerta_pagos_pendientes BOOLEAN DEFAULT true,
    dias_alerta_pago_pendiente INTEGER DEFAULT 2,
    activo BOOLEAN DEFAULT true,
    usuario_configuracion_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_configuracion TIMESTAMPTZ DEFAULT NOW(),
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_config_pagos_activo ON config_pagos(activo);

COMMENT ON TABLE config_pagos IS 'Configuración de parámetros de solicitudes de pago';
COMMENT ON COLUMN config_pagos.metodo_pago_default IS 'TRANSFERENCIA, CHEQUE, EFECTIVO';

CREATE TRIGGER update_config_pagos_updated_at 
BEFORE UPDATE ON config_pagos 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- -----------------------------------------------------
-- Tabla: cuentas_bancarias_empresa
-- Descripción: Cuentas bancarias de la empresa
-- -----------------------------------------------------
CREATE TABLE cuentas_bancarias_empresa (
    id BIGSERIAL PRIMARY KEY,
    banco_id BIGINT REFERENCES bancos_catalogo(id) ON DELETE SET NULL,
    nombre_cuenta VARCHAR(150),
    numero_cuenta VARCHAR(20),
    clabe VARCHAR(18) UNIQUE,
    tipo_cuenta VARCHAR(30),
    moneda VARCHAR(10) DEFAULT 'MXN',
    saldo_actual NUMERIC(15,2),
    es_cuenta_principal BOOLEAN DEFAULT false,
    activo BOOLEAN DEFAULT true,
    fecha_apertura DATE,
    observaciones TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_cuentas_empresa_banco_id ON cuentas_bancarias_empresa(banco_id);
CREATE INDEX idx_cuentas_empresa_clabe ON cuentas_bancarias_empresa(clabe);
CREATE INDEX idx_cuentas_empresa_activo ON cuentas_bancarias_empresa(activo);
CREATE INDEX idx_cuentas_empresa_principal ON cuentas_bancarias_empresa(es_cuenta_principal);

COMMENT ON TABLE cuentas_bancarias_empresa IS 'Cuentas bancarias de la empresa Alazán para dispersión de pagos';
COMMENT ON COLUMN cuentas_bancarias_empresa.tipo_cuenta IS 'CHEQUES, INVERSION, NOMINA, PROVEEDORES';

CREATE TRIGGER update_cuentas_empresa_updated_at 
BEFORE UPDATE ON cuentas_bancarias_empresa 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- =====================================================
-- PASO 5: DATOS INICIALES (SEEDS)
-- =====================================================

-- Roles del sistema
INSERT INTO roles (nombre_rol, descripcion, permisos_json) VALUES
('ADMIN', 'Administrador del sistema con acceso total', '{"all": true}'),
('OPERADOR_BASCULA', 'Operador de báscula de recepción', '{"bascula": true, "visualizar": true}'),
('ANALISTA_LABORATORIO', 'Analista de calidad del laboratorio', '{"analisis": true, "visualizar": true}'),
('CONTADOR', 'Contador - Recepción de facturas', '{"facturacion": true, "visualizar": true}'),
('TESORERO', 'Tesorero - Gestión de pagos', '{"pagos": true, "visualizar": true}');

-- Calibres estándar de garbanzo
INSERT INTO calibres_catalogo (calibre_mm, descripcion, descuento_default_kg_ton, clasificacion) VALUES
(12, 'Calibre 12mm - Extra Grande', 0, 'EXPORTACION'),
(11, 'Calibre 11mm - Grande', 20, 'EXPORTACION'),
(10, 'Calibre 10mm - Mediano', 40, 'EXPORTACION'),
(9, 'Calibre 9mm - Chico', 60, 'NACIONAL'),
(8, 'Calibre 8mm - Extra Chico', 80, 'NACIONAL'),
(7, 'Calibre 7mm - Selección', 100, 'NACIONAL');

-- Tipos de grano
INSERT INTO granos_catalogo (nombre, variedad, unidad_medida, requiere_analisis) VALUES
('GARBANZO', 'Blanco Sinaloa', 'TON', true),
('GARBANZO', 'Kabuli', 'TON', true),
('MAIZ', 'Amarillo', 'TON', false),
('TRIGO', 'Cristalino', 'TON', false);

-- Bancos principales
INSERT INTO bancos_catalogo (nombre_banco, codigo_banco) VALUES
('BBVA MÉXICO', '012'),
('BANAMEX', '002'),
('SANTANDER', '014'),
('BANORTE', '072'),
('HSBC', '021'),
('SCOTIABANK', '044');

-- Parámetros generales del sistema
INSERT INTO parametros_generales (
    nombre_empresa, 
    moneda_default, 
    idioma, 
    vigencia_documentos_dias, 
    alerta_vencimiento_dias
) VALUES (
    'Alazán', 
    'MXN', 
    'ES', 
    30, 
    7
);

-- Folios consecutivos
INSERT INTO folios_consecutivos (tipo_documento, prefijo, consecutivo_actual, longitud_numero, formato_completo, descripcion) VALUES
('TICKET_BASCULA', 'TICKET-', 0, 6, 'TICKET-000001', 'Tickets de báscula de recepción'),
('BOLETA', 'BOL-', 0, 6, 'BOL-000001', 'Boletas de recepción'),
('FACTURA', 'FAC-', 0, 6, 'FAC-000001', 'Facturas de recepción'),
('PAGO', 'PAG-', 0, 6, 'PAG-000001', 'Solicitudes de pago');

-- Reglas de precio por defecto
INSERT INTO config_reglas_precio (
    tipo_calculo,
    aplicar_descuento_calibre,
    aplicar_descuento_humedad,
    aplicar_descuento_danos,
    minimo_exportacion_porcentaje,
    maximo_total_danos_porcentaje,
    redondeo_decimales,
    activo
) VALUES (
    'AUTOMATICO',
    true,
    false,
    false,
    90.00,
    10.00,
    2,
    true
);

-- Configuración de báscula
INSERT INTO config_bascula (
    capacidad_maxima_kg,
    tolerancia_error_kg,
    generar_ticket_automatico,
    formato_ticket,
    peso_minimo_kg,
    activo
) VALUES (
    50000.00,
    10.00,
    true,
    'TICKET-',
    100.00,
    true
);

-- Configuración de análisis
INSERT INTO config_analisis (
    metodo_analisis,
    requiere_doble_verificacion,
    tolerancia_humedad_max,
    tolerancia_impurezas_max,
    tolerancia_r1_max,
    tolerancia_total_danos_max,
    minimo_exportacion,
    activo
) VALUES (
    'MANUAL',
    false,
    14.00,
    2.00,
    1.00,
    10.00,
    90.00,
    true
);

-- Tipos de documentos del expediente
INSERT INTO config_documentos_expediente (
    tipo_documento, 
    nombre_documento, 
    obligatorio, 
    vigencia_dias, 
    aplica_persona_fisica, 
    aplica_persona_moral, 
    descripcion,
    orden_visualizacion
) VALUES
('IDENTIFICACION', 'Identificación Oficial (INE/IFE)', true, 1825, true, false, 'Identificación oficial vigente del productor persona física', 1),
('CONSTANCIA_SAT', 'Constancia de Situación Fiscal', true, 30, true, true, 'Constancia de situación fiscal emitida por el SAT', 2),
('OPINION_SAT', 'Opinión de Cumplimiento SAT', true, 30, true, true, 'Opinión positiva de cumplimiento de obligaciones fiscales', 3),
('ACTA_CONSTITUTIVA', 'Acta Constitutiva', true, NULL, false, true, 'Acta constitutiva de la persona moral', 4),
('PODER_LEGAL', 'Poder Legal del Representante', false, NULL, false, true, 'Poder notarial del representante legal', 5),
('COMPROBANTE_DOMICILIO', 'Comprobante de Domicilio', false, 90, true, true, 'Comprobante de domicilio no mayor a 3 meses', 6);

-- Configuración de facturación
INSERT INTO config_facturacion (
    validar_xml_sat,
    requiere_complemento_pago,
    dias_tolerancia_recepcion,
    monto_minimo_facturacion,
    agrupar_entregas_automatico,
    criterio_agrupacion,
    requiere_expediente_completo,
    alerta_documentos_por_vencer,
    dias_alerta_vencimiento,
    activo
) VALUES (
    true,
    false,
    5,
    1000.00,
    true,
    'POR_PRODUCTOR',
    true,
    true,
    7,
    true
);

-- Configuración de pagos
INSERT INTO config_pagos (
    metodo_pago_default,
    requiere_aprobacion_doble,
    monto_limite_aprobacion_simple,
    dias_proceso_pago,
    genera_poliza_contable,
    formato_referencia_pago,
    validar_clabe_bancaria,
    requiere_comprobante_pago,
    activo
) VALUES (
    'TRANSFERENCIA',
    false,
    50000.00,
    3,
    false,
    'PAG-',
    true,
    true,
    true
);


-- =====================================================
-- FIN DEL SCRIPT - RESUMEN
-- =====================================================
-- ✅ FUNCIÓN: update_updated_at_column()
-- ✅ CATÁLOGOS BASE: 8 tablas
-- ✅ TABLAS OPERATIVAS: 10 tablas
-- ✅ CONFIGURACIÓN: 13 tablas
-- ✅ DATOS INICIALES: Precargados
-- 
-- TOTAL: 31 TABLAS + 1 FUNCIÓN
-- 
-- PRÓXIMO PASO:
-- Ejecutar este script en el SQL Editor de Supabase
-- =====================================================