# 🚀 GUÍA DE INICIALIZACIÓN - Sistema de Manejo de Granos

## ✅ PASO 1: ACCEDER A CONFIGURACIÓN DE BD

1. **Inicia sesión** en la aplicación
2. En el **header superior derecho** (barra naranja), busca los botones junto al icono de usuario:
   ```
   [Usuario ▼]  [⚙️]  [🗄️ BD]
   ```
3. Haz clic en **"🗄️ BD"**
4. Se abrirá un **modal centrado** con la configuración de base de datos

---

## ✅ PASO 2: INICIALIZAR BASE DE DATOS

Se abrirá el panel de **"Configuración de Base de Datos"**

### **A. Crear Tablas (Primera vez)**

1. Haz clic en el botón:
   ```
   🗄️ Crear Tablas
   ```

2. Verás un mensaje de éxito:
   ```
   ✅ ¡Éxito! Sistema inicializado correctamente usando tabla KV
   ```

3. Se listarán las 10 tablas creadas:
   - ✅ productores_fedc4f18
   - ✅ compradores_fedc4f18
   - ✅ tickets_bascula_fedc4f18
   - ✅ boletas_fedc4f18
   - ✅ precios_config_fedc4f18
   - ✅ silos_fedc4f18
   - ✅ preliquidaciones_fedc4f18
   - ✅ facturas_fedc4f18
   - ✅ documentos_fedc4f18
   - ✅ pagos_fedc4f18

### **B. Insertar Datos de Prueba (Opcional)**

1. Haz clic en el botón:
   ```
   Insertar Datos de Ejemplo
   ```

2. Verás un mensaje de éxito:
   ```
   ✅ ¡Éxito! Datos de ejemplo insertados correctamente
   Productores insertados: 3
   Compradores insertados: 2
   ```

3. Ahora tienes datos listos para probar:
   - **3 Productores:**
     - Juan Pérez García
     - María González López
     - Agroindustrias del Norte SA de CV
   
   - **2 Compradores:**
     - Exportadora de Granos SA
     - Comercializadora Alazán

---

## ✅ PASO 3: VERIFICAR QUE TODO FUNCIONA

### **Probar Recepción de Granos:**

1. Ve a **"Recepción de Granos" → "Báscula"**
2. Haz clic en **"+ Nuevo Registro"**
3. Verás que los productores y compradores están disponibles en los dropdowns
4. Completa el formulario y guarda

### **Probar Preliquidación:**

1. Ve a **"Recepción de Granos" → "Preliquidación"**
2. Deberías ver la tabla con los tickets de báscula

### **Probar Facturas:**

1. Ve a **"Recepción de Facturas"**
2. Deberías ver la tabla vacía lista para recibir datos

### **Probar Pagos:**

1. Ve a **"Pagos"**
2. Deberías ver la tabla vacía lista para recibir datos

---

## 🔧 SOLUCIÓN DE PROBLEMAS

### ❌ **Error: "Failed to initialize"**

**Causa:** El servidor Supabase no respondió

**Solución:**
1. Verifica que el navegador tenga conexión a internet
2. Recarga la página (F5)
3. Intenta de nuevo

---

### ❌ **Error: "Error al insertar datos"**

**Causa:** La tabla KV no existe o hay un problema de permisos

**Solución:**
1. Primero haz clic en **"Crear Tablas"**
2. Espera el mensaje de éxito
3. Luego haz clic en **"Insertar Datos de Ejemplo"**

---

### ⚠️ **Los datos de ejemplo no aparecen en los dropdowns**

**Causa:** Los datos están en la BD pero el frontend aún no los carga

**Solución:**
1. Recarga la página (F5)
2. Navega a Báscula
3. Los datos deberían aparecer ahora

---

## 📊 ¿QUÉ SIGUE?

Después de inicializar, puedes:

### 1. **Configurar Precios**
   - Ve a **Recepción de Granos → Configuración**
   - Configura:
     - Precio Base USD
     - Tipo de Cambio
     - Descuentos por Calibre
     - Tabla de Exportación

### 2. **Agregar Silos**
   - Usa el endpoint: `POST /make-server-fedc4f18/silos`
   - O agrégalos manualmente desde el código de prueba

### 3. **Probar el Flujo Completo**
   ```
   Báscula → Análisis → Precio → Boleta → Volcado → Preliquidación
                                                           ↓
                                                      Facturas
                                                           ↓
                                                        Pagos
   ```

### 4. **Agregar Más Productores/Compradores**
   - Desde Báscula, haz clic en **"+ Nuevo"** junto al dropdown
   - O usa los endpoints API

---

## 💡 CONSEJOS

### ✅ **Datos de Prueba Activados**
Tu aplicación ya tiene `useTestData = true` en App.tsx, lo que significa que:
- Los registros de báscula ya tienen datos de prueba
- Las boletas ya tienen datos de análisis precargados
- Puedes probar todo el flujo sin capturar manualmente

### ✅ **Costo: $0 USD**
Todo funciona con el free tier de Supabase:
- 500 MB de base de datos
- 1 GB de storage
- 2 GB/mes de ancho de banda

### ✅ **Backup Automático**
Supabase hace backup automático de tus datos diariamente

---

## 📞 SOPORTE

Si algo no funciona:
1. Revisa la consola del navegador (F12 → Console)
2. Busca mensajes de error en rojo
3. Copia el error y analízalo

**Ubicación del componente:**
`/src/app/components/DatabaseSetup.tsx`

**Ubicación de las funciones de BD:**
`/supabase/functions/server/database.tsx`

**Ubicación de los endpoints:**
`/supabase/functions/server/index.tsx`

---

## ✅ ¡LISTO!

Tu sistema de base de datos está completo y listo para usar. 🎉
