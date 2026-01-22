-- =====================================================
-- SISTEMA DE GESTIÓN DE GRANOS - ALAZÁN
-- INICIALIZACIÓN DE BASE DE DATOS
-- =====================================================
-- Autor: Sistema Alazán
-- Fecha: 2026-01-15
-- Descripción: Scripts de creación de tablas para módulos:
--   - Recepción de Granos
--   - Recepción de Facturas  
--   - Pagos
-- =====================================================

-- =====================================================
-- FASE 1: CATÁLOGOS BASE (8 tablas)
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

-- Índices
CREATE INDEX idx_roles_activo ON roles(activo);

-- Comentarios
COMMENT ON TABLE roles IS 'Catálogo de roles y permisos del sistema';
COMMENT ON COLUMN roles.nombre_rol IS 'ADMIN, OPERADOR_BASCULA, ANALISTA_LABORATORIO, CONTADOR, TESORERO';
COMMENT ON COLUMN roles.permisos_json IS 'JSON con permisos por módulo: {"bascula": true, "analisis": false, ...}';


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

-- Índices
CREATE INDEX idx_usuarios_auth_user_id ON usuarios(auth_user_id);
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_rol_id ON usuarios(rol_id);
CREATE INDEX idx_usuarios_departamento ON usuarios(departamento);
CREATE INDEX idx_usuarios_activo ON usuarios(activo);

-- Comentarios
COMMENT ON TABLE usuarios IS 'Usuarios del sistema integrados con Supabase Auth';
COMMENT ON COLUMN usuarios.auth_user_id IS 'Referencia a auth.users de Supabase';
COMMENT ON COLUMN usuarios.departamento IS 'BASCULA, LABORATORIO, CONTABILIDAD, PAGOS, ADMIN';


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

-- Índices
CREATE INDEX idx_granos_activo ON granos_catalogo(activo);

-- Comentarios
COMMENT ON TABLE granos_catalogo IS 'Catálogo de tipos de grano: GARBANZO, MAIZ, TRIGO, etc.';
COMMENT ON COLUMN granos_catalogo.unidad_medida IS 'TON, KG, QUINTAL';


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

-- Índices
CREATE INDEX idx_calibres_activo ON calibres_catalogo(activo);

-- Comentarios
COMMENT ON TABLE calibres_catalogo IS 'Catálogo de calibres de garbanzo: 12mm, 11mm, 10mm, 9mm, 8mm, 7mm';
COMMENT ON COLUMN calibres_catalogo.calibre_mm IS 'Tamaño en milímetros: 12, 11, 10, 9, 8, 7';
COMMENT ON COLUMN calibres_catalogo.clasificacion IS 'EXPORTACION, NACIONAL';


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

-- Índices
CREATE INDEX idx_origenes_municipio ON origenes_catalogo(municipio);
CREATE INDEX idx_origenes_estado ON origenes_catalogo(estado);
CREATE INDEX idx_origenes_activo ON origenes_catalogo(activo);

-- Comentarios
COMMENT ON TABLE origenes_catalogo IS 'Catálogo de orígenes geográficos de productores';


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

-- Índices
CREATE INDEX idx_bancos_activo ON bancos_catalogo(activo);

-- Comentarios
COMMENT ON TABLE bancos_catalogo IS 'Catálogo de instituciones bancarias';


-- -----------------------------------------------------
-- Tabla: sedes_catalogo
-- Descripción: Catálogo de sedes o centros de acopio
-- -----------------------------------------------------
CREATE TABLE sedes_catalogo (
    id BIGSERIAL PRIMARY KEY,
    nombre_sede VARCHAR(150) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    estado VARCHAR(100) NOT NULL,
    tope_diario NUMERIC(15,2) DEFAULT 0,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_sedes_nombre ON sedes_catalogo(nombre_sede);
CREATE INDEX idx_sedes_activo ON sedes_catalogo(activo);

-- Comentarios
COMMENT ON TABLE sedes_catalogo IS 'Catálogo de sedes o centros de acopio con topes diarios de pago';
COMMENT ON COLUMN sedes_catalogo.tope_diario IS 'Tope diario de solicitudes de pago en pesos mexicanos';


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

-- Índices
CREATE INDEX idx_bodegas_activo ON bodegas_silos_catalogo(activo);
CREATE INDEX idx_bodegas_nombre ON bodegas_silos_catalogo(nombre_bodega);

-- Comentarios
COMMENT ON TABLE bodegas_silos_catalogo IS 'Catálogo de bodegas y silos para almacenamiento';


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

-- Índices
CREATE INDEX idx_productores_nombre ON productores(nombre);
CREATE INDEX idx_productores_rfc ON productores(rfc);
CREATE INDEX idx_productores_tipo_persona ON productores(tipo_persona);
CREATE INDEX idx_productores_activo ON productores(activo);
CREATE INDEX idx_productores_origen_id ON productores(origen_id);

-- Comentarios
COMMENT ON TABLE productores IS 'Catálogo maestro de productores de grano';
COMMENT ON COLUMN productores.tipo_persona IS 'FISICA, MORAL';
COMMENT ON COLUMN productores.atiende IS 'Nombre del representante legal (para personas morales)';


-- =====================================================
-- FASE 2: TABLAS OPERATIVAS - RECEPCIÓN DE GRANOS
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

-- Índices
CREATE INDEX idx_bascula_ticket_numero ON bascula_recepciones(ticket_numero);
CREATE INDEX idx_bascula_productor_id ON bascula_recepciones(productor_id);
CREATE INDEX idx_bascula_fecha_hora ON bascula_recepciones(fecha_hora);
CREATE INDEX idx_bascula_status ON bascula_recepciones(status);

-- Comentarios
COMMENT ON TABLE bascula_recepciones IS 'Registro de pesajes iniciales en báscula';
COMMENT ON COLUMN bascula_recepciones.status IS 'PENDIENTE_ANALISIS, EN_ANALISIS, COMPLETADO';
COMMENT ON COLUMN bascula_recepciones.t_productor IS 'Tipo de productor: FISICA, MORAL';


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

-- Índices
CREATE INDEX idx_analisis_ticket_numero ON analisis_calidad(ticket_numero);
CREATE INDEX idx_analisis_bascula_id ON analisis_calidad(bascula_id);
CREATE INDEX idx_analisis_status ON analisis_calidad(status);
CREATE INDEX idx_analisis_fecha ON analisis_calidad(fecha_analisis);

-- Comentarios
COMMENT ON TABLE analisis_calidad IS 'Análisis de calidad del garbanzo con cálculos automáticos';
COMMENT ON COLUMN analisis_calidad.status IS 'PENDIENTE, APROBADO, RECHAZADO';
COMMENT ON COLUMN analisis_calidad.total_danos IS 'Suma automática: Impurezas + R1 + Suma R2';
COMMENT ON COLUMN analisis_calidad.exportacion IS 'Cálculo automático: 100 - Total Daños';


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

-- Índices
CREATE INDEX idx_precios_fecha_vigencia ON precios_configuracion(fecha_vigencia_inicio, fecha_vigencia_fin);
CREATE INDEX idx_precios_activo ON precios_configuracion(activo);

-- Comentarios
COMMENT ON TABLE precios_configuracion IS 'Configuración de precios base y descuentos por calibre';
COMMENT ON COLUMN precios_configuracion.precio_base_mxn_ton IS 'Calculado automáticamente: Precio USD × Tipo de Cambio';
COMMENT ON COLUMN precios_configuracion.calibre_12mm_descuento IS 'Descuento en KG/TON para calibre 12mm';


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

-- Índices
CREATE INDEX idx_boletas_folio ON boletas(folio);
CREATE INDEX idx_boletas_ticket_numero ON boletas(ticket_numero);
CREATE INDEX idx_boletas_bascula_id ON boletas(bascula_id);
CREATE INDEX idx_boletas_fecha_hora ON boletas(fecha_hora);

-- Comentarios
COMMENT ON TABLE boletas IS 'Boletas de recepción con información completa y consolidada';
COMMENT ON COLUMN boletas.descuento_kg_ton IS 'Descuento aplicado en KG/TON';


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

-- Índices
CREATE INDEX idx_preliq_ticket_numero ON preliquidaciones(ticket_numero);
CREATE INDEX idx_preliq_productor_id ON preliquidaciones(productor_id);
CREATE INDEX idx_preliq_status ON preliquidaciones(status);
CREATE INDEX idx_preliq_fecha ON preliquidaciones(fecha_preliquidacion);

-- Comentarios
COMMENT ON TABLE preliquidaciones IS 'Cálculos de preliquidación antes del pago final';
COMMENT ON COLUMN preliquidaciones.status IS 'PENDIENTE, APROBADO, PAGADO';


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

-- Índices
CREATE INDEX idx_volcado_ticket_numero ON volcado_bodega(ticket_numero);
CREATE INDEX idx_volcado_bascula_id ON volcado_bodega(bascula_id);
CREATE INDEX idx_volcado_bodega_id ON volcado_bodega(bodega_id);
CREATE INDEX idx_volcado_status ON volcado_bodega(status);
CREATE INDEX idx_volcado_fecha ON volcado_bodega(fecha_hora_volcado);

-- Comentarios
COMMENT ON TABLE volcado_bodega IS 'Registro de volcado de grano a bodegas/silos';
COMMENT ON COLUMN volcado_bodega.status IS 'EN_PROCESO, COMPLETADO';


-- =====================================================
-- FASE 2: TABLAS OPERATIVAS - FACTURACIÓN Y PAGOS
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

-- Índices
CREATE INDEX idx_entregas_agrup_productor_id ON entregas_agrupadas(productor_id);
CREATE INDEX idx_entregas_agrup_status ON entregas_agrupadas(status);
CREATE INDEX idx_entregas_agrup_fecha ON entregas_agrupadas(fecha_agrupacion);

-- Comentarios
COMMENT ON TABLE entregas_agrupadas IS 'Agrupación de múltiples tickets para facturación conjunta';
COMMENT ON COLUMN entregas_agrupadas.tickets_agrupados IS 'Array JSON de ticket_numero agrupados';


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

-- Índices
CREATE INDEX idx_facturacion_entrega_id ON facturacion_recepciones(entrega_agrupada_id);
CREATE INDEX idx_facturacion_productor_id ON facturacion_recepciones(productor_id);
CREATE INDEX idx_facturacion_status ON facturacion_recepciones(status);
CREATE INDEX idx_facturacion_fecha ON facturacion_recepciones(fecha_recepcion);

-- Comentarios
COMMENT ON TABLE facturacion_recepciones IS 'Registro de facturas recibidas de productores';
COMMENT ON COLUMN facturacion_recepciones.status IS 'PENDIENTE_DOCUMENTOS, PENDIENTE_XML, LISTO_PAGO, ENVIADO_PAGOS';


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

-- Índices
CREATE INDEX idx_documentos_productor_id ON documentos_expediente(productor_id);
CREATE INDEX idx_documentos_facturacion_id ON documentos_expediente(facturacion_id);
CREATE INDEX idx_documentos_tipo ON documentos_expediente(tipo_documento);
CREATE INDEX idx_documentos_vigente ON documentos_expediente(vigente);

-- Comentarios
COMMENT ON TABLE documentos_expediente IS 'Documentos del expediente legal del productor';
COMMENT ON COLUMN documentos_expediente.tipo_documento IS 'IDENTIFICACION, CONSTANCIA_SAT, OPINION_SAT, ACTA_CONSTITUTIVA, OTRO';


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

-- Índices
CREATE INDEX idx_solicitudes_facturacion_id ON solicitudes_pago(facturacion_id);
CREATE INDEX idx_solicitudes_productor_id ON solicitudes_pago(productor_id);
CREATE INDEX idx_solicitudes_status ON solicitudes_pago(status);
CREATE INDEX idx_solicitudes_fecha ON solicitudes_pago(fecha_solicitud);

-- Comentarios
COMMENT ON TABLE solicitudes_pago IS 'Solicitudes de pago enviadas a Tesorería';
COMMENT ON COLUMN solicitudes_pago.status IS 'PENDIENTE, APROBADO, PAGADO, RECHAZADO';


-- =====================================================
-- TRIGGERS PARA UPDATED_AT AUTOMÁTICO
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Aplicar triggers a todas las tablas
CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_granos_updated_at BEFORE UPDATE ON granos_catalogo FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_calibres_updated_at BEFORE UPDATE ON calibres_catalogo FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_origenes_updated_at BEFORE UPDATE ON origenes_catalogo FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bancos_updated_at BEFORE UPDATE ON bancos_catalogo FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sedes_updated_at BEFORE UPDATE ON sedes_catalogo FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bodegas_updated_at BEFORE UPDATE ON bodegas_silos_catalogo FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_productores_updated_at BEFORE UPDATE ON productores FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bascula_updated_at BEFORE UPDATE ON bascula_recepciones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_analisis_updated_at BEFORE UPDATE ON analisis_calidad FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_precios_updated_at BEFORE UPDATE ON precios_configuracion FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_boletas_updated_at BEFORE UPDATE ON boletas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_preliq_updated_at BEFORE UPDATE ON preliquidaciones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_volcado_updated_at BEFORE UPDATE ON volcado_bodega FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_entregas_updated_at BEFORE UPDATE ON entregas_agrupadas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facturacion_updated_at BEFORE UPDATE ON facturacion_recepciones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_documentos_updated_at BEFORE UPDATE ON documentos_expediente FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_solicitudes_updated_at BEFORE UPDATE ON solicitudes_pago FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- =====================================================
-- DATOS INICIALES (SEEDS)
-- =====================================================

-- Roles iniciales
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

-- Sedes principales
INSERT INTO sedes_catalogo (nombre_sede, ciudad, estado, tope_diario) VALUES
('Sede Alazán Centro', 'Guadalajara', 'Jalisco', 500000),
('Sede Alazán Norte', 'Zapopan', 'Jalisco', 300000),
('Sede Alazán Sur', 'Tlaquepaque', 'Jalisco', 400000);


-- =====================================================
-- FIN DEL SCRIPT DE INICIALIZACIÓN
-- =====================================================
-- Total de tablas creadas: 19
-- - Fase 1 (Catálogos): 8 tablas
-- - Fase 2 (Operativas): 11 tablas
-- =====================================================