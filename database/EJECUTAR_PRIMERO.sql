-- =====================================================
-- ⚠️  SCRIPT DE CONFIGURACIÓN INICIAL - EJECUTAR PRIMERO
-- =====================================================
-- Este script debe ejecutarse ANTES de usar la aplicación
-- Desactiva RLS (Row Level Security) para permitir acceso
-- =====================================================

-- 1. DESACTIVAR RLS EN TODAS LAS TABLAS
-- =====================================================

DO $$
BEGIN
    -- Desactivar RLS en cada tabla si existe
    EXECUTE 'ALTER TABLE IF EXISTS roles DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS usuarios DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS granos_catalogo DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS calibres_catalogo DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS origenes_catalogo DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS bancos_catalogo DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS bodegas_silos_catalogo DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS productores DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS bascula_recepciones DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS analisis_calidad DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS precios_configuracion DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS boletas DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS preliquidaciones DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS volcado_bodega DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS entregas_agrupadas DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS facturacion_recepciones DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS documentos_expediente DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS solicitudes_pago DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS topes_pago_sede DISABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE IF EXISTS sedes DISABLE ROW LEVEL SECURITY';
    
    RAISE NOTICE '✅ RLS DESACTIVADO EN TODAS LAS TABLAS';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '⚠️  Algunas tablas no existen todavía (esto es normal si es la primera ejecución)';
END $$;


-- 2. VERIFICAR ESTADO DE RLS
-- =====================================================

SELECT 
    '📋 ESTADO DE RLS EN TABLAS' AS info;

SELECT 
    tablename AS "Tabla",
    CASE 
        WHEN rowsecurity THEN '🔒 ACTIVADO' 
        ELSE '✅ DESACTIVADO' 
    END AS "RLS"
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN (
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
    'solicitudes_pago'
)
ORDER BY tablename;


-- 3. MENSAJE FINAL
-- =====================================================

DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ CONFIGURACIÓN COMPLETADA';
    RAISE NOTICE '========================================';
    RAISE NOTICE '';
    RAISE NOTICE '📝 SIGUIENTE PASO:';
    RAISE NOTICE '   Ejecuta /database/insert_superusuario.sql';
    RAISE NOTICE '   para crear el superusuario y roles';
    RAISE NOTICE '';
    RAISE NOTICE '⚠️  IMPORTANTE PARA PRODUCCIÓN:';
    RAISE NOTICE '   Esto desactiva RLS (solo para desarrollo)';
    RAISE NOTICE '   En producción, configura políticas RLS apropiadas';
    RAISE NOTICE '';
END $$;
