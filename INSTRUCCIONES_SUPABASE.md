# 🚀 INSTRUCCIONES PARA CONECTAR NUEVO PROYECTO DE SUPABASE

## ✅ PASO 1: CREAR NUEVO PROYECTO EN SUPABASE

1. Ve a: https://supabase.com/dashboard
2. Click en: **"New Project"** (botón verde)
3. Completa el formulario:
   ```
   Project Name:     Sistema-Alazan-Granos
   Database Password: [Crear contraseña segura - GUARDARLA]
   Region:           South America (São Paulo)
   Pricing Plan:     Free
   ```
4. Click en: **"Create new project"**
5. Espera 2-3 minutos mientras se crea el proyecto

---

## 📋 PASO 2: OBTENER CREDENCIALES DEL PROYECTO

### A) Obtener URL y API Keys

1. Ve a: **Settings** ⚙️ → **API**
2. Copia estos 3 valores:

   ```
   Project URL:           https://xxxxxxxxxx.supabase.co
   anon/public key:       eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ...
   service_role key:      eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ...
   ```

### B) Obtener Database URL

1. Ve a: **Settings** ⚙️ → **Database**
2. Scroll hasta **Connection String**
3. Selecciona: **URI** (no Transaction, ni Session)
4. Copia la cadena completa:
   ```
   postgresql://postgres.[project-ref]:[password]@aws-0-us-west-1.pooler.supabase.com:6543/postgres
   ```

---

## 🔧 PASO 3: ACTUALIZAR CREDENCIALES EN EL CÓDIGO

### Archivo 1: `/utils/supabase/info.tsx`

Abre el archivo y reemplaza:

```typescript
// EXTRAER EL PROJECT_ID DE LA URL
// Si tu URL es: https://abcdefghijk.supabase.co
// El projectId es: abcdefghijk

export const projectId = "TU_PROJECT_ID_AQUI"
export const publicAnonKey = "TU_ANON_PUBLIC_KEY_AQUI"
```

**EJEMPLO:**
```typescript
export const projectId = "xyzabc123def"
export const publicAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh5emFiYzEyM2RlZiIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNjg..."
```

---

## 🔐 PASO 4: CONFIGURAR VARIABLES DE ENTORNO EN SUPABASE

Las Edge Functions necesitan acceso a las credenciales. Configúralas en Supabase:

1. Ve a: **Settings** ⚙️ → **Edge Functions**
2. Scroll hasta: **Environment Variables**
3. Agrega estas 3 variables (una por una):

   | Variable Name | Value |
   |---------------|-------|
   | `SUPABASE_URL` | Tu Project URL (https://xxx.supabase.co) |
   | `SUPABASE_ANON_KEY` | Tu anon/public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Tu service_role key (⚠️ SECRETA) |
   | `SUPABASE_DB_URL` | Tu Connection String (URI) |

4. Click en **"Add"** después de cada una

---

## 📊 PASO 5: CREAR LAS TABLAS EN LA BASE DE DATOS

### Opción A: Script Completo (Recomendado)

1. En Supabase, ve a: **SQL Editor**
2. Click en: **"+ New query"**
3. Copia el contenido del archivo: `/database/database_complete.sql`
4. Pega en el editor
5. Click en: **"Run"**
6. Espera 30-60 segundos

### Opción B: Scripts por Partes

Si el script completo falla, ejecuta en orden:

1. **Parte 1:** Catálogos Base (8 tablas)
   - Ejecuta desde línea 1 hasta "PARTE 1 COMPLETADA"

2. **Parte 2:** Tablas Operativas (10 tablas)
   - Ejecuta el segundo bloque

3. **Parte 3:** Tablas de Configuración (13 tablas)
   - Ejecuta el tercer bloque

---

## ✅ PASO 6: VERIFICAR LA INSTALACIÓN

### A) Verificar Tablas

1. Ve a: **Table Editor**
2. Deberías ver **31 tablas**:

   **Catálogos (8):**
   - roles
   - usuarios
   - granos_catalogo
   - calibres_catalogo
   - origenes_catalogo
   - bancos_catalogo
   - bodegas_silos_catalogo
   - productores

   **Operativas (10):**
   - bascula_recepciones
   - analisis_calidad
   - precios_configuracion
   - boletas
   - preliquidaciones
   - volcado_bodega
   - entregas_agrupadas
   - facturacion_recepciones
   - documentos_expediente
   - solicitudes_pago

   **Configuración (13):**
   - (Las 13 tablas de configuración adicionales)

### B) Verificar Datos Iniciales

1. Ve a: **Table Editor** → **roles**
2. Deberías ver 5 roles:
   - ADMIN
   - OPERADOR_BASCULA
   - ANALISTA_LABORATORIO
   - CONTADOR
   - TESORERO

3. Ve a: **calibres_catalogo**
4. Deberías ver 6 calibres (12mm, 11mm, 10mm, 9mm, 8mm, 7mm)

---

## 🔄 PASO 7: REINICIAR LA APLICACIÓN

Después de actualizar las credenciales:

1. Si la app está corriendo, detén el servidor
2. Reinicia la aplicación
3. La app ahora está conectada al nuevo proyecto de Supabase

---

## 🎯 RESUMEN DE ARCHIVOS A MODIFICAR

| Archivo | Qué actualizar |
|---------|----------------|
| `/utils/supabase/info.tsx` | projectId y publicAnonKey |
| Supabase Dashboard → Environment Variables | Las 4 variables de entorno |

---

## ⚠️ NOTAS IMPORTANTES

1. **NUNCA** compartas tu `service_role_key` públicamente
2. **GUARDA** tu contraseña de base de datos en un lugar seguro
3. Si pierdes la contraseña, puedes resetearla en Settings → Database
4. El plan Free de Supabase incluye:
   - 500 MB de base de datos
   - 1 GB de almacenamiento de archivos
   - 2 GB de transferencia
   - 500,000 Edge Function invocations

---

## 🆘 SOLUCIÓN DE PROBLEMAS

### Error: "Invalid API key"
- Verifica que copiaste correctamente la `anon/public key`
- Asegúrate de no tener espacios al inicio o final

### Error: "Project not found"
- Verifica que el `projectId` sea correcto
- El projectId es la parte de la URL entre `https://` y `.supabase.co`

### Error: "Edge Functions not working"
- Verifica que las Environment Variables estén configuradas
- Asegúrate de usar `SUPABASE_URL` (no `SUPABASE_API_URL`)

---

## 📞 SOPORTE

Si tienes problemas:
1. Revisa la documentación oficial: https://supabase.com/docs
2. Verifica los logs en: **Logs** → **Database** o **Edge Functions**
3. Consulta el estado de Supabase: https://status.supabase.com

---

✅ **¡Listo! Tu proyecto está conectado al nuevo Supabase.**
