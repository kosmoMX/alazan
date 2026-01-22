# 🔐 SOLUCIÓN: Configuración de Políticas RLS en Supabase

## 🎯 Problema
Error "Failed to fetch" al intentar acceder a las tablas desde la aplicación React.

## 🔍 Causa
Las tablas en Supabase tienen **Row Level Security (RLS)** activado por defecto, lo que bloquea el acceso a los datos desde el cliente.

---

## ✅ SOLUCIÓN RÁPIDA (DESARROLLO)

### Opción 1: Desactivar RLS completamente (Recomendado para desarrollo)

1. **Ve a tu proyecto en Supabase**: https://supabase.com/dashboard
2. **Abre el SQL Editor**:
   - En el menú lateral izquierdo, haz clic en **"SQL Editor"**
3. **Crea una nueva query** (botón "New query")
4. **Copia y pega este script completo**:

```sql
-- =====================================================
-- DESACTIVAR RLS EN TODAS LAS TABLAS (DESARROLLO)
-- =====================================================

-- IMPORTANTE: Esto es solo para desarrollo/pruebas
-- En producción, deberás configurar políticas específicas

-- Catálogos Base
ALTER TABLE IF EXISTS sedes DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS roles DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS usuarios DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS granos_catalogo DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS calibres_catalogo DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS origenes_catalogo DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bancos_catalogo DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bodegas_silos_catalogo DISABLE ROW LEVEL SECURITY;

-- Tablas Operativas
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

-- Tablas de Configuración de Precios
ALTER TABLE IF EXISTS precios_base DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS descuentos_calibre DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS descuentos_calibre_historial DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS descuentos_calibre_autorizaciones DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS precios_historial DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS tipo_cambio DISABLE ROW LEVEL SECURITY;

-- Verificar que se desactivó correctamente
SELECT 
    tablename,
    CASE 
        WHEN rowsecurity = false THEN '✅ RLS DESACTIVADO'
        ELSE '❌ RLS ACTIVADO'
    END AS estado_rls
FROM pg_tables
WHERE schemaname = 'public'
    AND tablename LIKE '%_%'
ORDER BY tablename;

-- Mensaje de confirmación
DO $$
BEGIN
    RAISE NOTICE '✅ RLS DESACTIVADO EN TODAS LAS TABLAS';
    RAISE NOTICE '⚠️  IMPORTANTE: Esto es solo para desarrollo';
    RAISE NOTICE '⚠️  En producción, configura políticas RLS apropiadas';
END $$;
```

5. **Ejecuta el script** (botón "Run" o presiona `Ctrl + Enter`)
6. **Verifica el resultado**: Deberías ver una tabla con todas las tablas mostrando "✅ RLS DESACTIVADO"

### ✨ ¡Listo! Tu aplicación debería funcionar ahora

---

## 🔒 OPCIÓN 2: Activar RLS con Políticas Permisivas (Más seguro)

Si prefieres mantener RLS activado pero permitir acceso durante desarrollo, usa este script:

```sql
-- =====================================================
-- CONFIGURAR POLÍTICAS RLS PERMISIVAS (DESARROLLO)
-- =====================================================

-- Esta opción mantiene RLS activado pero permite acceso completo
-- Es útil si quieres simular un entorno más cercano a producción

-- Función auxiliar para crear políticas permisivas
CREATE OR REPLACE FUNCTION crear_politicas_desarrollo(nombre_tabla TEXT)
RETURNS void AS $$
BEGIN
    -- Eliminar políticas existentes
    EXECUTE format('DROP POLICY IF EXISTS "Enable read access for all users" ON %I', nombre_tabla);
    EXECUTE format('DROP POLICY IF EXISTS "Enable insert access for all users" ON %I', nombre_tabla);
    EXECUTE format('DROP POLICY IF EXISTS "Enable update access for all users" ON %I', nombre_tabla);
    EXECUTE format('DROP POLICY IF EXISTS "Enable delete access for all users" ON %I', nombre_tabla);
    
    -- Habilitar RLS
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', nombre_tabla);
    
    -- Crear políticas permisivas
    EXECUTE format('CREATE POLICY "Enable read access for all users" ON %I FOR SELECT USING (true)', nombre_tabla);
    EXECUTE format('CREATE POLICY "Enable insert access for all users" ON %I FOR INSERT WITH CHECK (true)', nombre_tabla);
    EXECUTE format('CREATE POLICY "Enable update access for all users" ON %I FOR UPDATE USING (true)', nombre_tabla);
    EXECUTE format('CREATE POLICY "Enable delete access for all users" ON %I FOR DELETE USING (true)', nombre_tabla);
    
    RAISE NOTICE 'Políticas creadas para tabla: %', nombre_tabla;
END;
$$ LANGUAGE plpgsql;

-- Aplicar políticas a todas las tablas
SELECT crear_politicas_desarrollo('sedes');
SELECT crear_politicas_desarrollo('roles');
SELECT crear_politicas_desarrollo('usuarios');
SELECT crear_politicas_desarrollo('granos_catalogo');
SELECT crear_politicas_desarrollo('calibres_catalogo');
SELECT crear_politicas_desarrollo('origenes_catalogo');
SELECT crear_politicas_desarrollo('bancos_catalogo');
SELECT crear_politicas_desarrollo('bodegas_silos_catalogo');
SELECT crear_politicas_desarrollo('productores');
SELECT crear_politicas_desarrollo('bascula_recepciones');
SELECT crear_politicas_desarrollo('analisis_calidad');
SELECT crear_politicas_desarrollo('precios_configuracion');
SELECT crear_politicas_desarrollo('boletas');
SELECT crear_politicas_desarrollo('preliquidaciones');
SELECT crear_politicas_desarrollo('volcado_bodega');
SELECT crear_politicas_desarrollo('entregas_agrupadas');
SELECT crear_politicas_desarrollo('facturacion_recepciones');
SELECT crear_politicas_desarrollo('documentos_expediente');
SELECT crear_politicas_desarrollo('solicitudes_pago');
SELECT crear_politicas_desarrollo('topes_pago_sede');
SELECT crear_politicas_desarrollo('precios_base');
SELECT crear_politicas_desarrollo('descuentos_calibre');
SELECT crear_politicas_desarrollo('descuentos_calibre_historial');
SELECT crear_politicas_desarrollo('descuentos_calibre_autorizaciones');
SELECT crear_politicas_desarrollo('precios_historial');
SELECT crear_politicas_desarrollo('tipo_cambio');

-- Verificar políticas creadas
SELECT 
    schemaname,
    tablename,
    policyname,
    cmd AS operacion
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, cmd;

DO $$
BEGIN
    RAISE NOTICE '✅ POLÍTICAS RLS CONFIGURADAS PARA TODAS LAS TABLAS';
    RAISE NOTICE '✅ Acceso completo habilitado para desarrollo';
    RAISE NOTICE '⚠️  En producción, restringe estas políticas por usuario/rol';
END $$;
```

---

## 🎯 RECOMENDACIÓN

**Para desarrollo**: Usa la **Opción 1** (Desactivar RLS completamente)
- ✅ Más simple
- ✅ Sin complicaciones
- ✅ Fácil de revertir

**Para producción futura**: Usa la **Opción 2** y luego personaliza las políticas según roles de usuario.

---

## 📋 VERIFICACIÓN MANUAL (INTERFAZ GRÁFICA)

Si prefieres verificar o cambiar las políticas manualmente:

1. **Ve a tu proyecto en Supabase**
2. **Haz clic en "Table Editor"** en el menú lateral
3. **Selecciona una tabla** (ejemplo: `bascula_recepciones`)
4. **Haz clic en el botón "RLS disabled"** en la parte superior derecha
5. **Desactiva RLS** usando el toggle

Repite este proceso para **TODAS** las tablas:
- ✅ sedes
- ✅ roles
- ✅ usuarios
- ✅ granos_catalogo
- ✅ calibres_catalogo
- ✅ origenes_catalogo
- ✅ bancos_catalogo
- ✅ bodegas_silos_catalogo
- ✅ productores
- ✅ bascula_recepciones
- ✅ analisis_calidad
- ✅ precios_configuracion
- ✅ boletas
- ✅ preliquidaciones
- ✅ volcado_bodega
- ✅ entregas_agrupadas
- ✅ facturacion_recepciones
- ✅ documentos_expediente
- ✅ solicitudes_pago
- ✅ topes_pago_sede
- ✅ precios_base
- ✅ descuentos_calibre
- ✅ descuentos_calibre_historial
- ✅ descuentos_calibre_autorizaciones
- ✅ precios_historial
- ✅ tipo_cambio

---

## 🚨 IMPORTANTE: PRODUCCIÓN

Cuando muevas tu aplicación a producción, deberás:

1. **Reactivar RLS** en todas las tablas
2. **Crear políticas específicas** por rol de usuario
3. **Usar autenticación de Supabase** para validar usuarios

Ejemplo de política por rol:

```sql
-- Ejemplo: Solo usuarios con rol ADMIN pueden eliminar registros
CREATE POLICY "Admin can delete" ON bascula_recepciones
FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM usuarios u
        INNER JOIN roles r ON u.rol_id = r.id
        WHERE u.auth_user_id = auth.uid()
        AND r.nombre_rol = 'ADMIN'
    )
);
```

---

## 📞 SIGUIENTE PASO

Después de ejecutar uno de estos scripts:

1. **Regresa a tu aplicación**
2. **Recarga la página** (F5)
3. **Prueba nuevamente** las funcionalidades

El error "Failed to fetch" debería desaparecer. 🎉

---

## 🔧 DIAGNÓSTICO ADICIONAL

Si el error persiste después de configurar RLS:

1. **Verifica tu conexión a Supabase**:
   - URL del proyecto correcta en `/src/lib/supabase.ts`
   - API Key (anon key) correcta

2. **Verifica que las tablas existen**:
   ```sql
   SELECT tablename 
   FROM pg_tables 
   WHERE schemaname = 'public'
   ORDER BY tablename;
   ```

3. **Revisa la consola del navegador**:
   - Abre DevTools (F12)
   - Ve a la pestaña "Console"
   - Busca errores específicos de Supabase

---

## ✅ RESUMEN

**Error**: "Failed to fetch" → **Causa**: RLS activado → **Solución**: Desactivar RLS (Opción 1)

**Ejecuta el primer script SQL en Supabase y listo.** 🚀
