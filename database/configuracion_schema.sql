-- =====================================================
-- SISTEMA DE GESTIÓN DE GRANOS - ALAZÁN
-- TABLAS DE CONFIGURACIÓN DEL SISTEMA
-- =====================================================
-- Autor: Sistema Alazán
-- Fecha: 2026-01-15
-- Descripción: Tablas de configuración para opciones activas:
--   ✅ Parámetros Generales
--   ✅ Reglas de Precio
--   ✅ Recepción de Granos
--   ✅ Recepción de Facturas
--   ✅ Pagos
--
-- Opciones pendientes (sin tablas por ahora):
--   ⬜ Producción
--   ⬜ Bodega
--   ⬜ Instrucciones de Embarque
--   ⬜ Bitácoras
--   ⬜ Consultas
-- =====================================================

-- =====================================================
-- 1. PARÁMETROS GENERALES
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

-- Índices
CREATE INDEX idx_parametros_fecha_act ON parametros_generales(fecha_actualizacion);

-- Comentarios
COMMENT ON TABLE parametros_generales IS 'Configuraciones globales del sistema Alazán';
COMMENT ON COLUMN parametros_generales.vigencia_documentos_dias IS 'Días de vigencia por defecto para documentos del expediente';
COMMENT ON COLUMN parametros_generales.alerta_vencimiento_dias IS 'Días antes del vencimiento para generar alerta';

-- Trigger
CREATE TRIGGER update_parametros_generales_updated_at 
BEFORE UPDATE ON parametros_generales 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Dato inicial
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

-- Índices
CREATE INDEX idx_folios_tipo ON folios_consecutivos(tipo_documento);
CREATE INDEX idx_folios_activo ON folios_consecutivos(activo);

-- Comentarios
COMMENT ON TABLE folios_consecutivos IS 'Gestión de folios consecutivos para diferentes tipos de documentos';
COMMENT ON COLUMN folios_consecutivos.formato_completo IS 'Ejemplo: BOL-000001, TICKET-000001, FAC-000001';

-- Trigger
CREATE TRIGGER update_folios_updated_at 
BEFORE UPDATE ON folios_consecutivos 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Datos iniciales
INSERT INTO folios_consecutivos (tipo_documento, prefijo, consecutivo_actual, longitud_numero, formato_completo, descripcion) VALUES
('TICKET_BASCULA', 'TICKET-', 0, 6, 'TICKET-000001', 'Tickets de báscula de recepción'),
('BOLETA', 'BOL-', 0, 6, 'BOL-000001', 'Boletas de recepción'),
('FACTURA', 'FAC-', 0, 6, 'FAC-000001', 'Facturas de recepción'),
('PAGO', 'PAG-', 0, 6, 'PAG-000001', 'Solicitudes de pago');


-- =====================================================
-- 2. REGLAS DE PRECIO
-- =====================================================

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

-- Índices
CREATE INDEX idx_reglas_precio_activo ON config_reglas_precio(activo);
CREATE INDEX idx_reglas_precio_fecha ON config_reglas_precio(fecha_vigencia);

-- Comentarios
COMMENT ON TABLE config_reglas_precio IS 'Configuración de reglas de negocio para cálculo de precios';
COMMENT ON COLUMN config_reglas_precio.tipo_calculo IS 'AUTOMATICO, MANUAL';
COMMENT ON COLUMN config_reglas_precio.formula_descuento_humedad IS 'Fórmula para calcular descuento por humedad excedente';
COMMENT ON COLUMN config_reglas_precio.formula_descuento_danos IS 'Fórmula para calcular descuento por daños totales';

-- Trigger
CREATE TRIGGER update_reglas_precio_updated_at 
BEFORE UPDATE ON config_reglas_precio 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Dato inicial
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

-- Índices
CREATE INDEX idx_tipo_cambio_fecha ON tipos_cambio_historico(fecha DESC);
CREATE INDEX idx_tipo_cambio_fuente ON tipos_cambio_historico(fuente);

-- Comentarios
COMMENT ON TABLE tipos_cambio_historico IS 'Histórico de tipos de cambio USD a MXN';
COMMENT ON COLUMN tipos_cambio_historico.fuente IS 'BANXICO, MANUAL, SAT';
COMMENT ON COLUMN tipos_cambio_historico.tipo_cambio_fix IS 'Tipo de cambio FIX oficial usado en cálculos';

-- Trigger
CREATE TRIGGER update_tipo_cambio_updated_at 
BEFORE UPDATE ON tipos_cambio_historico 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- =====================================================
-- 3. RECEPCIÓN DE GRANOS
-- =====================================================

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

-- Índices
CREATE INDEX idx_config_bascula_activo ON config_bascula(activo);

-- Comentarios
COMMENT ON TABLE config_bascula IS 'Configuración de parámetros de la báscula de recepción';
COMMENT ON COLUMN config_bascula.capacidad_maxima_kg IS 'Capacidad máxima de peso en kg';
COMMENT ON COLUMN config_bascula.tolerancia_error_kg IS 'Tolerancia de error permitida en el peso';

-- Trigger
CREATE TRIGGER update_config_bascula_updated_at 
BEFORE UPDATE ON config_bascula 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Dato inicial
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

-- Índices
CREATE INDEX idx_config_analisis_activo ON config_analisis(activo);

-- Comentarios
COMMENT ON TABLE config_analisis IS 'Configuración de parámetros de análisis de calidad';
COMMENT ON COLUMN config_analisis.metodo_analisis IS 'MANUAL, AUTOMATIZADO, MIXTO';
COMMENT ON COLUMN config_analisis.tolerancia_humedad_max IS 'Humedad máxima permitida en porcentaje';

-- Trigger
CREATE TRIGGER update_config_analisis_updated_at 
BEFORE UPDATE ON config_analisis 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Dato inicial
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


-- =====================================================
-- 4. RECEPCIÓN DE FACTURAS
-- =====================================================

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

-- Índices
CREATE INDEX idx_config_docs_tipo ON config_documentos_expediente(tipo_documento);
CREATE INDEX idx_config_docs_activo ON config_documentos_expediente(activo);
CREATE INDEX idx_config_docs_orden ON config_documentos_expediente(orden_visualizacion);

-- Comentarios
COMMENT ON TABLE config_documentos_expediente IS 'Configuración de tipos de documentos requeridos en expediente';
COMMENT ON COLUMN config_documentos_expediente.tipo_documento IS 'IDENTIFICACION, CONSTANCIA_SAT, OPINION_SAT, ACTA_CONSTITUTIVA, etc.';
COMMENT ON COLUMN config_documentos_expediente.vigencia_dias IS 'Días de vigencia del documento (NULL = sin vencimiento)';

-- Trigger
CREATE TRIGGER update_config_docs_updated_at 
BEFORE UPDATE ON config_documentos_expediente 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Datos iniciales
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

-- Índices
CREATE INDEX idx_config_facturacion_activo ON config_facturacion(activo);

-- Comentarios
COMMENT ON TABLE config_facturacion IS 'Configuración de parámetros de recepción de facturas';
COMMENT ON COLUMN config_facturacion.criterio_agrupacion IS 'POR_PRODUCTOR, POR_FECHA, POR_CALIBRE, MANUAL';
COMMENT ON COLUMN config_facturacion.dias_tolerancia_recepcion IS 'Días de tolerancia para recibir factura después de entrega';

-- Trigger
CREATE TRIGGER update_config_facturacion_updated_at 
BEFORE UPDATE ON config_facturacion 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Dato inicial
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


-- =====================================================
-- 5. PAGOS
-- =====================================================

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

-- Índices
CREATE INDEX idx_config_pagos_activo ON config_pagos(activo);

-- Comentarios
COMMENT ON TABLE config_pagos IS 'Configuración de parámetros de solicitudes de pago';
COMMENT ON COLUMN config_pagos.metodo_pago_default IS 'TRANSFERENCIA, CHEQUE, EFECTIVO';
COMMENT ON COLUMN config_pagos.monto_limite_aprobacion_simple IS 'Monto máximo que requiere una sola aprobación';
COMMENT ON COLUMN config_pagos.dias_proceso_pago IS 'Días estimados para procesar el pago';

-- Trigger
CREATE TRIGGER update_config_pagos_updated_at 
BEFORE UPDATE ON config_pagos 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Dato inicial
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

-- Índices
CREATE INDEX idx_cuentas_empresa_banco_id ON cuentas_bancarias_empresa(banco_id);
CREATE INDEX idx_cuentas_empresa_clabe ON cuentas_bancarias_empresa(clabe);
CREATE INDEX idx_cuentas_empresa_activo ON cuentas_bancarias_empresa(activo);
CREATE INDEX idx_cuentas_empresa_principal ON cuentas_bancarias_empresa(es_cuenta_principal);

-- Comentarios
COMMENT ON TABLE cuentas_bancarias_empresa IS 'Cuentas bancarias de la empresa Alazán para dispersión de pagos';
COMMENT ON COLUMN cuentas_bancarias_empresa.tipo_cuenta IS 'CHEQUES, INVERSION, NOMINA, PROVEEDORES';
COMMENT ON COLUMN cuentas_bancarias_empresa.es_cuenta_principal IS 'Indica si es la cuenta principal para pagos';

-- Trigger
CREATE TRIGGER update_cuentas_empresa_updated_at 
BEFORE UPDATE ON cuentas_bancarias_empresa 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- =====================================================
-- OPCIONES PENDIENTES (Sin tablas por ahora)
-- =====================================================

-- ⬜ PRODUCCIÓN
--    Tablas pendientes: A definir cuando se desarrolle el módulo

-- ⬜ BODEGA
--    Tablas pendientes: A definir cuando se desarrolle el módulo

-- ⬜ INSTRUCCIONES DE EMBARQUE
--    Tablas pendientes: A definir cuando se desarrolle el módulo

-- ⬜ BITÁCORAS
--    Tablas pendientes: A definir cuando se desarrolle el módulo
--    Nota: Considerar tabla de auditoria_logs para tracking de cambios

-- ⬜ CONSULTAS
--    Tablas pendientes: Probablemente no requiera tablas adicionales
--    Nota: Este módulo usaría vistas SQL o consultas dinámicas


-- =====================================================
-- FIN DEL SCRIPT DE CONFIGURACIÓN
-- =====================================================
-- Total de tablas creadas: 13 tablas de configuración
--
-- DISTRIBUCIÓN:
-- ✅ Parámetros Generales: 2 tablas
--    - parametros_generales
--    - folios_consecutivos
--
-- ✅ Reglas de Precio: 2 tablas
--    - config_reglas_precio
--    - tipos_cambio_historico
--
-- ✅ Recepción de Granos: 2 tablas
--    - config_bascula
--    - config_analisis
--
-- ✅ Recepción de Facturas: 2 tablas
--    - config_documentos_expediente
--    - config_facturacion
--
-- ✅ Pagos: 2 tablas
--    - config_pagos
--    - cuentas_bancarias_empresa
--
-- ⬜ Producción: 0 tablas (pendiente)
-- ⬜ Bodega: 0 tablas (pendiente)
-- ⬜ Instrucciones de Embarque: 0 tablas (pendiente)
-- ⬜ Bitácoras: 0 tablas (pendiente)
-- ⬜ Consultas: 0 tablas (pendiente)
-- =====================================================
