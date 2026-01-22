-- =====================================================
-- SCRIPT: Configurar políticas RLS para permitir acceso
-- =====================================================
-- Este script configura las políticas de seguridad para
-- permitir acceso público a las tablas (solo para desarrollo)
-- =====================================================

-- DESACTIVAR RLS temporalmente para desarrollo
-- (En producción, deberás configurar políticas específicas por usuario)

-- CATÁLOGOS BASE
ALTER TABLE IF EXISTS sedes DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS roles DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS usuarios DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS granos_catalogo DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS calibres_catalogo DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS origenes_catalogo DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bancos_catalogo DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bodegas_silos_catalogo DISABLE ROW LEVEL SECURITY;

-- TABLAS OPERATIVAS
ALTER TABLE IF EXISTS productores DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bascula_recepciones DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS analisis_calidad DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS precios_configuracion DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS boletas DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS preliquidaciones DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS volcado_bodega DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS entregas_agrupadas DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS facturacion_recepciones DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS documentos_expediente DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS solicitudes_pago DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS topes_pago_sede DISABLE ROW LEVEL SECURITY;

-- TABLAS DE CONFIGURACIÓN DE PRECIOS
ALTER TABLE IF EXISTS precios_base DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS descuentos_calibre DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS descuentos_calibre_historial DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS descuentos_calibre_autorizaciones DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS precios_historial DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS tipo_cambio DISABLE ROW LEVEL SECURITY;

-- Verificar que las políticas se desactivaron correctamente
SELECT 
    tablename,
    CASE 
        WHEN rowsecurity = false THEN '✅ RLS DESACTIVADO'
        ELSE '❌ RLS ACTIVADO'
    END AS estado_rls
FROM pg_tables
WHERE schemaname = 'public'
    AND tablename IN (
    'sedes',
    'roles', 
    'usuarios', 
    'granos_catalogo',
    'calibres_catalogo',
    'origenes_catalogo',
    'bancos_catalogo',
    'bodegas_silos_catalogo',
    'productores',
    'bascula_recepciones',
    'analisis_calidad',
    'precios_configuracion',
    'boletas',
    'preliquidaciones',
    'volcado_bodega',
    'entregas_agrupadas',
    'facturacion_recepciones',
    'documentos_expediente',
    'solicitudes_pago',
    'topes_pago_sede',
    'precios_base',
    'descuentos_calibre',
    'descuentos_calibre_historial',
    'descuentos_calibre_autorizaciones',
    'precios_historial',
    'tipo_cambio'
)
ORDER BY tablename;

-- Mensaje de confirmación
DO $$
BEGIN
    RAISE NOTICE '✅ RLS DESACTIVADO EN TODAS LAS TABLAS';
    RAISE NOTICE '⚠️  IMPORTANTE: Esto es solo para desarrollo';
    RAISE NOTICE '⚠️  En producción, configura políticas RLS apropiadas';
END $$;