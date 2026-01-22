# 🚀 Guía Rápida de Uso - Sistema Alazán

**Versión:** 1.0.0  
**Fecha:** 16 de Enero, 2026  
**Estado:** ✅ Operacional

---

## 📖 Tabla de Contenidos

1. [Inicio Rápido](#inicio-rápido)
2. [Inicialización de la Base de Datos](#inicialización-de-la-base-de-datos)
3. [Flujo de Trabajo Completo](#flujo-de-trabajo-completo)
4. [Pantallas Principales](#pantallas-principales)
5. [Configuración del Sistema](#configuración-del-sistema)
6. [Roles y Permisos](#roles-y-permisos)
7. [Solución de Problemas](#solución-de-problemas)

---

## 🎯 Inicio Rápido

### Requisitos Previos
- ✅ Proyecto Supabase activo
- ✅ URL: `https://qpqmxzfnqwnjchkbhzjj.supabase.co`
- ✅ Navegador web moderno (Chrome, Firefox, Edge)

### Primer Uso
1. **Abrir la aplicación** en el navegador
2. **Hacer clic en el ícono de Configuración** ⚙️ (esquina superior derecha)
3. **Ir a "Scripts SQL"** (primera pestaña)
4. **Seguir las instrucciones** de inicialización de la base de datos

---

## 🗄️ Inicialización de la Base de Datos

### ⚠️ IMPORTANTE: Ejecutar en este orden

#### Paso 1: Crear las Tablas
1. Abrir el panel de **Configuración** (⚙️)
2. Ir a la pestaña **"Scripts SQL"**
3. Hacer clic en **"🔗 Abrir SQL Editor"**
4. Copiar el contenido del archivo `/database/quick_init.sql`
5. Pegar en el SQL Editor de Supabase
6. Hacer clic en **"Run"** o presionar `Ctrl + Enter`
7. **Esperar 30-60 segundos** a que termine

**Resultado esperado:**
```
✓ 18 tablas creadas
✓ Catálogos con datos iniciales
✓ Mensaje de éxito en consola
```

#### Paso 2: Desactivar RLS (Desarrollo)
1. En el mismo SQL Editor
2. Copiar el contenido del archivo `/database/EJECUTAR_PRIMERO.sql`
3. Pegar y ejecutar
4. **Tiempo estimado:** 5 segundos

**Resultado esperado:**
```
✓ RLS desactivado en todas las tablas
✓ Acceso sin restricciones para desarrollo
```

#### Paso 3: Crear Superusuario y Roles
1. En el mismo SQL Editor
2. Copiar el contenido del archivo `/database/insert_superusuario.sql`
3. Pegar y ejecutar
4. **Tiempo estimado:** 5 segundos

**Resultado esperado:**
```
✓ 6 roles creados (ADMIN, OPERADOR_BASCULA, etc.)
✓ Superusuario: admin@alazan.com
```

#### Verificación Final
1. Ir a **Configuración → Usuarios**
2. Deberías ver **1 usuario** (Superusuario Alazán)
3. Ir a **Configuración → Roles**
4. Deberías ver **6 roles** del sistema

---

## 🔄 Flujo de Trabajo Completo

### 📋 Recepción de Granos (Flujo Principal)

```mermaid
graph TD
    A[1. Báscula Recepción] --> B[2. Análisis de Laboratorio]
    B --> C[3. Generación de Boleta]
    C --> D[4. Autorización de Precio]
    D --> E[5. Pre-liquidación]
    E --> F[6. Volcado a Bodega]
```

#### 1️⃣ Báscula - Recepción de Granos
**Responsable:** Operador de Báscula

1. Hacer clic en **"Recepción de Granos"** en el menú lateral
2. Seleccionar **"Báscula"** en el submenú
3. Hacer clic en **"+ Nuevo Registro"**
4. Completar el formulario:
   - **No. Ticket:** Se genera automáticamente
   - **Fecha y Hora:** Se genera automáticamente
   - **Productor:** Seleccionar de la lista o crear nuevo
   - **Origen:** Lugar de procedencia
   - **Chofer, Placas, Ton. Aprox, HAS:** Datos opcionales
   - **Peso Bruto:** Leer de báscula o capturar manual
5. Hacer clic en **"Guardar"**

**Resultado:**
- ✅ Ticket guardado
- ✅ Visible en la tabla de Báscula
- ✅ Listo para Análisis

---

#### 2️⃣ Análisis de Laboratorio
**Responsable:** Analista de Laboratorio

1. Ir a **"Recepción de Granos → Análisis"**
2. Verás los tickets pendientes de análisis
3. Hacer clic en el ticket a analizar
4. Completar los campos:
   - **Impurezas, R1, R2:** Valores de análisis
   - **Desglose de R2:** 7 componentes
   - **Calibre:** Seleccionar (44-46, 46-48, etc.)
   - **Humedad:** Porcentaje
5. **Tomar al menos 1 foto** (obligatorio)
6. Hacer clic en **"Guardar Análisis"**

**Cálculos Automáticos:**
- ✅ **Suma R2** = R2 + Cafés/Lisos + Manchados + QUEB/MXC/MITD/CAM + Helados + Alimonados + Revolcados
- ✅ **Total de Daños** = Impurezas + R1 + Suma R2
- ✅ **Exportación** = 100 - Total de Daños
- ✅ **Precio Sugerido** = Calculado según % exportación y calibre

**Resultado:**
- ✅ Análisis guardado
- ✅ Boleta preliminar creada automáticamente
- ✅ Enviado a pantalla de Precio

---

#### 3️⃣ Generación de Boleta
**Responsable:** Sistema (Automático después de Análisis)

La boleta pasa por 3 estados:
1. **PRELIMINAR** - Creada después del análisis
2. **CONFIRMACIÓN** - Después de autorización de precio
3. **FINAL** - Después de volcado a bodega

**Para ver boletas:**
1. Ir a **"Recepción de Granos → Boleta"**
2. Buscar por ticket o productor
3. Hacer clic en **"👁️ Ver"** para ver detalles

---

#### 4️⃣ Autorización de Precio
**Responsable:** Control de Calidad / Gerencia

1. Ir a **"Recepción de Granos → Precio"**
2. Verás 2 pestañas:
   - **AUTORIZAR** - Boletas pendientes de análisis
   - **RENEGOCIAR** - Boletas con precio rechazado

##### Pestaña AUTORIZAR:
1. Seleccionar boleta de la tabla
2. Revisar:
   - **Precio Sugerido:** Calculado automáticamente
   - **% Exportación:** Del análisis
   - **Calibre:** Del análisis
   - **Tiempo restante:** Contador regresivo (4 min)
3. Opciones:
   - **✓ Aceptar precio** - Autoriza el precio sugerido
   - **✗ Rechazar y renegociar** - Envía a pestaña RENEGOCIAR

##### Pestaña RENEGOCIAR:
1. Ver boletas rechazadas
2. Hacer clic en **"Renegociar Precio"**
3. Seleccionar nuevo precio (P1-P27) u "Otro"
4. Ingresar **Justificación** (obligatorio)
5. Hacer clic en **"Guardar Nueva Boleta"**

**Autorización Automática:**
- ⏱️ Si pasan **4 minutos** sin acción, el precio se autoriza automáticamente
- 🔔 Solo aplica para boletas de análisis (no renegociación)
- ⚙️ Tiempo configurable en Configuración → Parámetros Generales

**Resultado:**
- ✅ Precio autorizado
- ✅ Boleta lista para Pre-liquidación

---

#### 5️⃣ Pre-liquidación
**Responsable:** Operador de Báscula / Contador

1. Ir a **"Recepción de Granos → Pre-liquidación"**
2. Verás la tabla compartida con Báscula
3. Buscar ticket con precio autorizado
4. Hacer clic en **"Pre-liquidación"**
5. Completar:
   - **Peso Neto:** Capturar peso después de descarga
   - **Tara:** Se calcula automáticamente (Peso Bruto - Peso Neto)
6. Revisar el cálculo:
   - **Importe:** Peso Neto × Precio
   - **Descuento:** Según calibre (kg/ton)
   - **Neto a Pagar:** Importe - Descuento
7. Hacer clic en **"Guardar Pre-liquidación"**

**Resultado:**
- ✅ Pre-liquidación guardada
- ✅ Listo para Volcado

---

#### 6️⃣ Volcado a Bodega
**Responsable:** Operador de Volcado

1. Ir a **"Recepción de Granos → Volcado"**
2. Ver boletas pendientes de volcado
3. Hacer clic en **"Asignar Silo"**
4. Seleccionar:
   - **Tipo de Silo:** Normal o Pulmón
   - **Silo específico:** De la lista configurada
5. Hacer clic en **"Asignar Silo"**

**Resultado:**
- ✅ Silo asignado
- ✅ Boleta marcada como FINAL
- ✅ **Flujo de Recepción completado** 🎉

---

### 💰 Flujo de Facturación y Pagos

#### 1️⃣ Recepción de Facturas

1. Ir a **"Recepción de Facturas"**
2. Buscar ticket volcado
3. Hacer clic en **"Recibir Factura"**
4. Completar formulario:
   - **Folio Fiscal (UUID):** 36 caracteres
   - **Serie y Folio:** De la factura
   - **Monto:** Verificar que coincida
   - **Archivo XML:** Subir archivo
   - **Archivo PDF:** Subir archivo
5. Hacer clic en **"Guardar Factura"**

**Resultado:**
- ✅ Factura registrada
- ✅ Status: "LISTO PARA PAGO"

---

#### 2️⃣ Cesión de Derechos

1. En la misma pantalla de facturas
2. Hacer clic en **"Detalle de Factura"**
3. Ir a la pestaña **"Cesión de Derechos"**
4. Completar datos del cesionario:
   - **Nombre/Razón Social**
   - **RFC**
   - **Banco, Cuenta, CLABE**
5. Subir **Archivo de Cesión**
6. Hacer clic en **"Guardar Cesión"**

**Resultado:**
- ✅ Cesión registrada
- ✅ Listo para solicitar pago

---

#### 3️⃣ Pagos a Productores

1. Ir a **"Pagos → Productores"**
2. Ver tickets listos para pago
3. **Seleccionar tickets** con checkbox
4. Hacer clic en **"Solicitar Pago"**

**El sistema verifica:**
- ✅ Tope diario de la sede no excedido
- ✅ Documentación completa
- ✅ Sin pagos duplicados

**Estados de Pago:**
- 🟡 **SOLICITAR** - Listo para solicitar
- 🔵 **PAGO SOLICITADO** - Esperando autorización
- 🟢 **AUTORIZADO** - Aprobado para pago
- ✅ **PAGADO** - Pago completado

---

#### 4️⃣ Autorización de Pagos (Sede)

1. Ir a **"Pagos → Sede"**
2. Ver solicitudes pendientes
3. Revisar monto total vs tope diario
4. Hacer clic en **"Autorizar"** o **"Rechazar"**
5. Si se autoriza, capturar:
   - **Fecha de Pago**
   - **Folio de Pago**
   - **Forma de Pago**
6. Hacer clic en **"Confirmar Pago"**

**Resultado:**
- ✅ Pago autorizado y registrado
- ✅ Status: "PAGADO"
- ✅ **Ciclo completo finalizado** 🎉

---

## 🖥️ Pantallas Principales

### 🏠 Inicio
- Dashboard principal
- Resumen de actividad
- Acceso rápido a funciones

### 🚛 Recepción de Granos
**Submenú:**
- **Báscula** - Registro de entrada
- **Análisis** - Análisis de laboratorio
- **Boleta** - Visualización de boletas
- **Precio** - Autorización/Renegociación
- **Pre-liquidación** - Cálculo de pago
- **Volcado** - Asignación de silos

### 📄 Recepción de Facturas
- Registro de facturas
- Cesión de derechos
- Validación de documentos

### 💰 Pagos
**Submenú:**
- **Productores** - Gestión de pagos
- **Sede** - Autorización y control

### 🏭 Producción
- **(En desarrollo)**

### 📦 Bodega
- **(En desarrollo)**

### 🚢 Instrucciones de Embarque
- **(En desarrollo)**

### 📊 Bitácoras
- **(En desarrollo)**

### 🔍 Consultas
- **(En desarrollo)**

---

## ⚙️ Configuración del Sistema

### Acceso a Configuración
1. Hacer clic en el ícono **⚙️** (esquina superior derecha)
2. Se abrirá el panel de configuración con múltiples pestañas

### Pestañas Disponibles

#### 📜 Scripts SQL
- Instrucciones de inicialización
- Enlaces directos a SQL Editor
- Guías paso a paso

#### 🔍 Diagnóstico BD
- Verificación de conexión
- Estado de tablas
- Conteo de registros
- Detección de problemas

#### ⚙️ Parámetros Generales
- Tiempo de autorización automática (min)
- Configuración global del sistema

#### 💲 Reglas de Precio
**Configuración de Precios:**
- **Precio BASE USD/TON:** Precio base en dólares
- **Tipo de Cambio FIX:** Tasa de conversión a MXN
- **Fecha FIX:** Vigencia del tipo de cambio
- **Calibre Base:** Para cálculos

**Tabla de Calibres:**
| Calibre | Descuento (kg/ton) |
|---------|-------------------|
| 44-46   | 0                 |
| 46-48   | 500               |
| 48-50   | 2,000             |
| 50-52   | 3,000             |
| 52-54   | 3,500             |

**Tabla de Exportación (P1-P27):**
- 27 niveles de precio
- Descuentos por % de exportación
- Editable desde la interfaz

**Fórmula:**
```
Precio BASE MXN/TON = Precio BASE USD/TON × Tipo de Cambio FIX
Precio Final = Precio BASE MXN/TON - Descuento Exportación - Descuento Calibre
```

#### 🚛 Recepción de Granos
**Configuración de Campos de Báscula:**
- Habilitar/deshabilitar campos
- Marcar campos obligatorios
- Personalizar nombres de campos

**Catálogos Maestros:**
- **Orígenes:** Lista de lugares de procedencia
- **Compradores:** Lista de compradores
- **Productos:** Tipos de granos

**Silos Pulmón:**
- Configurar silos disponibles
- Agregar/eliminar silos

#### 👥 Usuarios
**Gestión de Usuarios:**
- Crear nuevos usuarios
- Asignar roles
- Activar/desactivar usuarios
- Editar información

**Superusuario protegido:**
- Email: admin@alazan.com
- No se puede eliminar

#### 👔 Roles
**Roles del Sistema:**
1. **ADMIN** - Acceso completo
2. **OPERADOR_BASCULA** - Báscula y Pre-liquidación
3. **ANALISTA_LABORATORIO** - Análisis de calidad
4. **CONTADOR** - Facturación
5. **TESORERO** - Pagos
6. **OPERADOR_VOLCADO** - Volcado a bodega

#### 🔐 Permisos por Pantalla
- Configurar acceso por rol
- Pantallas visibles/ocultas
- Permisos de lectura/escritura

#### 💰 Pagos
**Topes Diarios por Sede:**
- Configurar monto máximo diario
- Por sede (Navojoa, Hermosillo, Guaymas)
- Activar/desactivar control

---

## 👥 Roles y Permisos

### Roles del Sistema

#### 1. ADMIN
**Acceso:** Total
**Pantallas:**
- ✅ Todas las pantallas
- ✅ Configuración completa
- ✅ Gestión de usuarios y roles

**Permisos especiales:**
- Crear/editar/eliminar usuarios
- Modificar configuraciones
- Acceso a todas las funciones

---

#### 2. OPERADOR_BASCULA
**Acceso:** Recepción
**Pantallas:**
- ✅ Báscula - Recepción de Granos
- ✅ Pre-liquidación
- ✅ Consultas de tickets

**Funciones:**
- Registrar entradas de báscula
- Capturar peso neto
- Ver tickets propios

---

#### 3. ANALISTA_LABORATORIO
**Acceso:** Análisis
**Pantallas:**
- ✅ Análisis de Laboratorio
- ✅ Consultas de análisis

**Funciones:**
- Realizar análisis de calidad
- Tomar/subir fotos de muestras
- Calcular % de exportación
- Generar boletas preliminares

---

#### 4. CONTADOR
**Acceso:** Facturación
**Pantallas:**
- ✅ Recepción de Facturas
- ✅ Cesión de Derechos
- ✅ Consultas financieras

**Funciones:**
- Registrar facturas
- Validar documentos
- Gestionar cesión de derechos
- Preparar solicitudes de pago

---

#### 5. TESORERO
**Acceso:** Pagos
**Pantallas:**
- ✅ Pagos → Productores
- ✅ Pagos → Sede
- ✅ Consultas de pagos

**Funciones:**
- Autorizar pagos
- Verificar topes diarios
- Registrar folios de pago
- Confirmar pagos realizados

---

#### 6. OPERADOR_VOLCADO
**Acceso:** Bodega
**Pantallas:**
- ✅ Volcado a Bodega
- ✅ Consultas de silos

**Funciones:**
- Asignar silos
- Registrar volcado
- Consultar disponibilidad de bodega

---

## 🔧 Solución de Problemas

### ❌ Error: "Failed to fetch"
**Causa:** RLS (Row Level Security) está activado

**Solución:**
1. Ir a **Configuración → Scripts SQL**
2. Ejecutar el script `/database/EJECUTAR_PRIMERO.sql`
3. Recargar la página

---

### ❌ Error: "relation does not exist"
**Causa:** Las tablas no están creadas

**Solución:**
1. Ir a **Configuración → Scripts SQL**
2. Ejecutar el script `/database/quick_init.sql`
3. Esperar 30-60 segundos
4. Verificar en **Configuración → Diagnóstico BD**

---

### ❌ No veo ningún usuario en "Gestión de Usuarios"
**Causa:** El superusuario no se creó

**Solución:**
1. Ir a **Configuración → Scripts SQL**
2. Ejecutar el script `/database/insert_superusuario.sql`
3. Recargar la página
4. Verificar en **Configuración → Usuarios**

---

### ❌ Los cálculos de precio no son correctos
**Causa:** Configuración de precios no establecida

**Solución:**
1. Ir a **Configuración → Reglas de Precio**
2. Verificar:
   - **Precio BASE USD/TON** está configurado
   - **Tipo de Cambio FIX** está configurado
   - **Tabla de Calibres** tiene valores correctos
   - **Tabla de Exportación** tiene 27 niveles

---

### ❌ La autorización automática no funciona
**Causa:** Tiempo no configurado o navegador bloqueando timers

**Solución:**
1. Ir a **Configuración → Parámetros Generales**
2. Verificar "Tiempo de Autorización Automática"
3. Debe ser > 0 minutos
4. Mantener la pestaña del navegador activa

---

### ❌ No puedo solicitar pago (excede tope diario)
**Causa:** Se alcanzó el límite diario de la sede

**Solución:**
1. Ir a **Configuración → Pagos**
2. Revisar el tope configurado para tu sede
3. Opciones:
   - Esperar al día siguiente
   - Contactar a gerencia para aumentar tope
   - Priorizar pagos urgentes

---

### ❌ No aparece el botón de "Pre-liquidación" en un ticket
**Causa:** El precio no está autorizado

**Solución:**
1. Verificar en **Recepción de Granos → Precio**
2. El ticket debe tener status "Autorizado CC"
3. Si está pendiente, autorizar el precio primero

---

### ❌ No puedo asignar silo en Volcado
**Causa:** Pre-liquidación no completada

**Solución:**
1. Ir a **Recepción de Granos → Pre-liquidación**
2. Buscar el ticket
3. Completar el peso neto
4. Guardar pre-liquidación
5. Luego ir a Volcado

---

## 📞 Soporte

### Checklist de Verificación
Antes de reportar un problema, verifica:

- [ ] ✅ La base de datos está inicializada (3 scripts ejecutados)
- [ ] ✅ Tienes conexión a internet
- [ ] ✅ El proyecto de Supabase está activo
- [ ] ✅ Ejecutaste el script EJECUTAR_PRIMERO.sql (desactivar RLS)
- [ ] ✅ Refrescaste la página después de cambios en BD
- [ ] ✅ Revisaste la consola del navegador (F12) para ver errores

### Información Útil para Reportar Problemas
Cuando reportes un problema, incluye:

1. **Pantalla donde ocurre:** (ej. "Báscula - Recepción de Granos")
2. **Acción que realizabas:** (ej. "Intentaba guardar un nuevo registro")
3. **Mensaje de error:** (copia exacta del mensaje)
4. **Navegador:** (Chrome, Firefox, Edge, Safari)
5. **Pasos para reproducir:** Lista numerada de acciones

---

## 🎉 ¡Listo para Usar!

El sistema **Alazán - Gestión de Granos** está completamente funcional y listo para gestionar el flujo completo de recepción, análisis, facturación y pagos.

**Recuerda:**
- 📊 Inicializar la base de datos primero
- 👥 Crear usuarios por departamento
- ⚙️ Configurar precios y catálogos
- 🔄 Seguir el flujo de trabajo establecido

---

**Última Actualización:** 16 de Enero, 2026  
**Versión:** 1.0.0  
**Desarrollado para:** Alazán - Gestión de Granos
