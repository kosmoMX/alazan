# 📋 Inicialización de Base de Datos - Sistema Alazán

## ⚠️ IMPORTANTE: Ejecutar en este orden

### 🎯 Paso 1: Crear las Tablas
**Archivo:** `/database/quick_init.sql`

Este script crea todas las 18 tablas del sistema con datos iniciales.

**Ejecutar en:** [Supabase SQL Editor](https://supabase.com/dashboard/project/tlgrhbjsutxboavfhkmi/sql/new)

```sql
-- Copiar y pegar todo el contenido de /database/quick_init.sql
```

**Tiempo estimado:** 30-60 segundos

---

### 🔓 Paso 2: Desactivar RLS (Políticas de Seguridad)
**Archivo:** `/database/EJECUTAR_PRIMERO.sql`

Este script desactiva Row Level Security para permitir acceso durante desarrollo.

**Ejecutar en:** [Supabase SQL Editor](https://supabase.com/dashboard/project/tlgrhbjsutxboavfhkmi/sql/new)

```sql
-- Copiar y pegar todo el contenido de /database/EJECUTAR_PRIMERO.sql
```

**Tiempo estimado:** 5 segundos

⚠️ **Nota:** Esto es solo para desarrollo. En producción debes configurar políticas RLS apropiadas.

---

### 👤 Paso 3: Crear Superusuario y Roles
**Archivo:** `/database/insert_superusuario.sql`

Este script crea:
- 6 Roles del sistema (ADMIN, OPERADOR_BASCULA, etc.)
- 1 Superusuario protegido (admin@alazan.com)

**Ejecutar en:** [Supabase SQL Editor](https://supabase.com/dashboard/project/tlgrhbjsutxboavfhkmi/sql/new)

```sql
-- Copiar y pegar todo el contenido de /database/insert_superusuario.sql
```

**Tiempo estimado:** 5 segundos

**Resultado esperado:**
```
ROLES CREADOS:
+----+---------------------------+
| id | nombre_rol                |
+----+---------------------------+
| 1  | ADMIN                     |
| 2  | OPERADOR_BASCULA          |
| 3  | ANALISTA_LABORATORIO      |
| 4  | CONTADOR                  |
| 5  | TESORERO                  |
| 6  | OPERADOR_VOLCADO          |
+----+---------------------------+

SUPERUSUARIO CREADO:
+----+---------------------+------------------+
| id | nombre_completo     | email            |
+----+---------------------+------------------+
| 1  | Superusuario Alazán | admin@alazan.com |
+----+---------------------+------------------+
```

---

## ✅ Verificación

Después de ejecutar los 3 scripts:

1. **Ve a Supabase Table Editor:**
   - https://supabase.com/dashboard/project/tlgrhbjsutxboavfhkmi/editor

2. **Verifica que existen estas tablas:**
   - ✓ roles (con 6 registros)
   - ✓ usuarios (con 1 registro - superusuario)
   - ✓ granos_catalogo (con 5 registros)
   - ✓ calibres_catalogo (con 9 registros)
   - ✓ bancos_catalogo (con 11 registros)
   - ✓ origenes_catalogo (vacía)
   - ✓ bodegas_silos_catalogo (vacía)
   - ✓ productores (vacía)
   - ✓ Y las demás tablas del flujo

3. **Prueba la aplicación:**
   - Abre Configuración → Usuarios
   - Deberías ver el superusuario creado
   - Abre Configuración → Roles
   - Deberías ver los 6 roles creados

---

## 🔧 Solución de Problemas

### Error: "relation does not exist"
- Las tablas no se crearon
- Ejecuta primero `/database/quick_init.sql`

### Error: "Failed to fetch" o "permission denied"
- RLS está bloqueando el acceso
- Ejecuta `/database/EJECUTAR_PRIMERO.sql`

### Error: "column nombre does not exist"
- La estructura de la tabla es diferente
- Verifica que usaste el script correcto
- La columna correcta es `nombre_completo` no `nombre`

### Error: "duplicate key value violates unique constraint"
- Los datos ya existen
- Esto es normal si ejecutas el script más de una vez
- El script usa `ON CONFLICT DO NOTHING` para evitar duplicados

---

## 📊 Estructura de Datos Iniciales

### Roles del Sistema
1. **ADMIN** - Acceso completo al sistema
2. **OPERADOR_BASCULA** - Gestiona recepción en báscula
3. **ANALISTA_LABORATORIO** - Realiza análisis de calidad
4. **CONTADOR** - Gestiona facturación y documentos
5. **TESORERO** - Autoriza y ejecuta pagos
6. **OPERADOR_VOLCADO** - Gestiona volcado a bodega

### Superusuario
- **Email:** admin@alazan.com
- **Nombre:** Superusuario Alazán
- **Rol:** ADMIN
- **Estado:** Activo
- **Protección:** No se puede eliminar desde la interfaz

---

## 📝 Notas Adicionales

- Los scripts son **idempotentes**: Se pueden ejecutar múltiples veces sin problemas
- Usa `ON CONFLICT` para evitar duplicados
- Las tablas incluyen triggers para `updated_at` automático
- Los IDs son `BIGSERIAL` para escalabilidad

---

## 🚀 Después de la Inicialización

Una vez completados los 3 pasos:

1. **Gestión de Usuarios:**
   - Crea usuarios para cada departamento
   - Asigna roles apropiados
   - Configura permisos

2. **Catálogos Maestros:**
   - Configura Orígenes (países/regiones)
   - Crea Bodegas/Silos
   - Registra Productores

3. **Configuración de Precios:**
   - Define precios base USD/TON
   - Configura tipo de cambio
   - Establece vigencias

4. **Flujo de Recepción:**
   - Báscula → Análisis → Boleta → Precio → Pre-liquidación → Volcado
   - Facturación → Pagos

---

## 📞 Soporte

Si encuentras algún problema, verifica:
1. ✅ Que ejecutaste los scripts en orden
2. ✅ Que la URL de Supabase es correcta
3. ✅ Que el proyecto está activo
4. ✅ Que tienes acceso al proyecto

---

**¡Listo para usar el Sistema Alazán! 🎉**
