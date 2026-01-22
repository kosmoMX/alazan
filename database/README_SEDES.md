# 📍 Agregar Tabla de Sedes a Supabase

## ⚠️ PROBLEMA
La tabla `sedes_catalogo` no existe en la base de datos de Supabase, causando el error:
```
Could not find the table 'public.sedes_catalogo' in the schema cache
```

## ✅ SOLUCIÓN

### **Opción 1: SQL Editor de Supabase (RECOMENDADO)**

1. **Ir a Supabase Dashboard**
   - Abre tu proyecto en [supabase.com](https://supabase.com)
   - Ve a la sección **SQL Editor**

2. **Ejecutar el Script**
   - Copia el contenido del archivo `/database/add_sedes_table.sql`
   - Pégalo en el SQL Editor
   - Haz clic en **RUN** o presiona `Ctrl + Enter`

3. **Verificar**
   - Deberías ver el mensaje: `Tabla sedes_catalogo creada exitosamente`
   - Verifica que aparezcan 4 sedes iniciales

---

### **Opción 2: Línea de Comandos (Avanzado)**

Si tienes acceso a `psql`:

```bash
psql -h <tu-proyecto>.supabase.co \
     -p 5432 \
     -d postgres \
     -U postgres \
     -f database/add_sedes_table.sql
```

---

## 📋 ESTRUCTURA DE LA TABLA

```sql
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
```

### **Campos:**
- `id` - ID autoincremental
- `nombre_sede` - Nombre de la sede (ej: "Sede Navojoa")
- `ciudad` - Ciudad donde está ubicada
- `estado` - Estado de México
- `tope_diario` - Tope diario de pagos en pesos mexicanos
- `activo` - Status de la sede (activo/inactivo)
- `created_at` - Fecha de creación
- `updated_at` - Fecha de última actualización

---

## 📊 DATOS INICIALES

El script insertará 4 sedes de ejemplo:

| Sede | Ciudad | Estado | Tope Diario |
|------|--------|--------|-------------|
| Sede Navojoa | Navojoa | Sonora | $5,000,000 |
| Sede Hermosillo | Hermosillo | Sonora | $3,000,000 |
| Sede Guaymas | Guaymas | Sonora | $2,000,000 |
| Sede Obregón | Ciudad Obregón | Sonora | $4,000,000 |

---

## 🔐 PERMISOS (Row Level Security)

Si tienes RLS habilitado, ejecuta también:

```sql
-- Habilitar RLS
ALTER TABLE sedes_catalogo ENABLE ROW LEVEL SECURITY;

-- Política para lectura (todos los usuarios autenticados)
CREATE POLICY "Permitir lectura de sedes a usuarios autenticados" 
ON sedes_catalogo
FOR SELECT
TO authenticated
USING (true);

-- Política para inserción (solo administradores)
CREATE POLICY "Permitir inserción de sedes a administradores" 
ON sedes_catalogo
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM usuarios 
    WHERE auth_user_id = auth.uid() 
    AND rol_id IN (SELECT id FROM roles WHERE nombre_rol = 'ADMIN')
  )
);

-- Política para actualización (solo administradores)
CREATE POLICY "Permitir actualización de sedes a administradores" 
ON sedes_catalogo
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM usuarios 
    WHERE auth_user_id = auth.uid() 
    AND rol_id IN (SELECT id FROM roles WHERE nombre_rol = 'ADMIN')
  )
);

-- Política para eliminación (solo administradores)
CREATE POLICY "Permitir eliminación de sedes a administradores" 
ON sedes_catalogo
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM usuarios 
    WHERE auth_user_id = auth.uid() 
    AND rol_id IN (SELECT id FROM roles WHERE nombre_rol = 'ADMIN')
  )
);
```

---

## ✅ VERIFICACIÓN

Después de ejecutar el script, verifica que todo esté correcto:

```sql
-- Ver todas las sedes
SELECT * FROM sedes_catalogo ORDER BY nombre_sede;

-- Contar sedes activas
SELECT COUNT(*) FROM sedes_catalogo WHERE activo = true;

-- Ver estructura de la tabla
\d sedes_catalogo
```

---

## 🎯 SIGUIENTE PASO

Una vez ejecutado el script:
1. Recarga tu aplicación
2. Ve a **Configuración del Sistema → Parámetros Generales → Catálogos Maestros**
3. Haz clic en la pestaña **📍 Sedes**
4. ¡Deberías ver las 4 sedes cargadas!

---

## 🐛 TROUBLESHOOTING

### Error: "relation already exists"
La tabla ya existe. Verifica con:
```sql
SELECT * FROM sedes_catalogo;
```

### Error: "function update_updated_at_column() does not exist"
Primero ejecuta el schema completo o crea la función:
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';
```

### Error de permisos
Asegúrate de estar conectado como usuario `postgres` o con permisos suficientes.

---

¡Listo! La tabla de sedes estará funcionando. 🎉
