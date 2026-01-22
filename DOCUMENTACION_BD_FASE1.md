# 📊 BASE DE DATOS - FASE 1: Flujo de Boletas

## ✅ SISTEMA DE ALMACENAMIENTO

Este sistema usa la **tabla KV (Key-Value)** de Supabase que ya está configurada.

**Estructura de claves:**
- `productores:{id}` - Datos de productores
- `compradores:{id}` - Datos de compradores
- `boletas:{ticket}` - Boletas completas
- `tickets_bascula:{ticket}` - Tickets de báscula

**Ventajas:**
- ✅ No requiere crear tablas SQL
- ✅ Flexible para prototipos
- ✅ Ya está disponible en tu proyecto
- ✅ Perfecto para desarrollo iterativo

---

## ✅ ESTRUCTURAS DE DATOS

### 1. **Productores**
Almacenados como: `productores:{id}`

**Campos:**
- `id` - UUID único
- `nombre` - Nombre completo del productor
- `rfc` - RFC fiscal
- `tipo_persona` - 'fisica' o 'moral'
- `direccion` - Dirección física
- `telefono` - Número de contacto
- `email` - Correo electrónico
- `cuenta_bancaria` - Número de cuenta
- `banco` - Nombre del banco
- `created_at`, `updated_at` - Control de fechas

---

### 2. **Compradores**
Almacenados como: `compradores:{id}`

**Campos:**
- `id` - UUID único
- `nombre` - Nombre de la empresa/persona
- `rfc` - RFC fiscal
- `direccion` - Dirección física
- `telefono` - Número de contacto
- `email` - Correo electrónico
- `created_at`, `updated_at` - Control de fechas

---

### 3. **Tickets de Báscula**
Almacenados como: `tickets_bascula:{ticket}`

**Campos:**
- `id` - UUID único
- `numero_ticket` - Número único de ticket (ej: 1233, 1234)
- `fecha` - Fecha del ticket
- `hora` - Hora del ticket
- `placa` - Placa del vehículo
- `productor_id` - Referencia a `productores_fedc4f18`
- `productor_nombre` - Nombre del productor (denormalizado)
- `comprador_id` - Referencia a `compradores_fedc4f18`
- `comprador_nombre` - Nombre del comprador (denormalizado)
- `peso_bruto` - Peso bruto en TON
- `peso_tara` - Peso tara en TON
- `peso_neto` - Peso neto en TON
- `producto` - Tipo de grano (ej: Garbanzo)
- `chofer` - Nombre del chofer
- `observaciones` - Notas adicionales
- `created_at`, `updated_at` - Control de fechas

---

### 4. **Boletas** ⭐ (Tabla Principal)
Almacenadas como: `boletas:{ticket}`

**Campos principales:**
- `id` - UUID único
- `numero_ticket` - Número único (relacionado con báscula)
- `ticket_bascula_id` - Referencia al ticket original

**Grid superior (10 campos):**
- `fecha`, `hora`, `placa`, `chofer`
- `productor_id`, `productor_nombre`
- `comprador_id`, `comprador_nombre`
- `producto`, `variedad`

**Pesos:**
- `peso_bruto`, `peso_tara`, `peso_neto`

**Análisis:**
- `calibre` - Calibre del garbanzo
- `humedad` - % de humedad
- `descuento` - KG/TON
- `analisis_completo` - JSON con análisis detallado

**Precio:**
- `precio_base_usd` - Precio BASE USD/TON
- `tipo_cambio` - Tipo de cambio FIX
- `precio_base_mxn` - Precio BASE MXN/TON (calculado)
- `precio_autorizado_mxn` - Precio autorizado
- `precio_final_mxn` - Precio final aceptado

**Estado del flujo:**
- `status` - Estados posibles:
  - `sin_precio` - Boleta creada, esperando autorización de precio
  - `precio_autorizado` - Precio autorizado, esperando aceptación del productor
  - `precio_aceptado` - Productor aceptó el precio (flujo completado)
  - `renegociacion` - Productor rechazó el precio, necesita renegociar
  - `volcado` - Material ya descargado

---

## 🔌 API ENDPOINTS DISPONIBLES

### **Setup Inicial**
```
POST /make-server-fedc4f18/db/initialize
```
Crea todas las tablas.

```
POST /make-server-fedc4f18/db/seed
```
Inserta datos de ejemplo (productores y compradores).

---

### **Productores**
```
GET /make-server-fedc4f18/productores
```
Obtiene todos los productores.

```
POST /make-server-fedc4f18/productores
Body: { nombre, rfc, tipo_persona, telefono, email, ... }
```
Crea un nuevo productor.

---

### **Compradores**
```
GET /make-server-fedc4f18/compradores
```
Obtiene todos los compradores.

```
POST /make-server-fedc4f18/compradores
Body: { nombre, rfc, telefono, email, ... }
```
Crea un nuevo comprador.

---

### **Boletas**
```
GET /make-server-fedc4f18/boletas
GET /make-server-fedc4f18/boletas?status=sin_precio
```
Obtiene todas las boletas (opcional: filtrar por status).

```
GET /make-server-fedc4f18/boletas/:ticket
```
Obtiene una boleta específica por número de ticket.

```
POST /make-server-fedc4f18/boletas
Body: { numero_ticket, fecha, placa, productor_nombre, ... }
```
Crea una nueva boleta.

```
PUT /make-server-fedc4f18/boletas/:ticket
Body: { campos a actualizar }
```
Actualiza una boleta completa.

```
POST /make-server-fedc4f18/boletas/:ticket/status
Body: { status: "precio_aceptado" }
```
Actualiza solo el status de una boleta.

---

## 🔄 FLUJO DE USO

### **1. Báscula registra entrada:**
```javascript
POST /boletas
{
  numero_ticket: 1233,
  fecha: "2026-01-08",
  hora: "14:30:00",
  placa: "ABC-123",
  productor_nombre: "Juan Pérez",
  comprador_nombre: "Exportadora SA",
  peso_bruto: 25.5,
  peso_tara: 8.2,
  peso_neto: 17.3,
  producto: "Garbanzo",
  calibre: "12mm",
  humedad: 14.5,
  status: "sin_precio" // Estado inicial
}
```

### **2. Autorización de precio:**
```javascript
PUT /boletas/1233
{
  precio_base_usd: 800,
  tipo_cambio: 18.5,
  precio_base_mxn: 14800, // 800 × 18.5
  precio_autorizado_mxn: 14500,
  status: "precio_autorizado"
}
```

### **3. Productor ACEPTA:**
```javascript
POST /boletas/1233/status
{
  status: "precio_aceptado"
}
```

### **4. Productor RECHAZA:**
```javascript
POST /boletas/1233/status
{
  status: "renegociacion"
}
```

---

## 📝 PRÓXIMAS TABLAS (Cuando se necesiten)

- `analisis_fedc4f18` - Análisis detallados de laboratorio
- `precios_base_fedc4f18` - Configuración de precios por calibre
- `volcado_fedc4f18` - Registro de descargas
- `renegociaciones_fedc4f18` - Historial de renegociaciones
- `facturas_fedc4f18` - Facturas XML cargadas

---

## ⚠️ IMPORTANTE

- Todas las tablas tienen el sufijo `_fedc4f18` para evitar conflictos.
- Los endpoints usan el prefijo `/make-server-fedc4f18/`.
- Las relaciones entre tablas usan UUIDs.
- Los nombres (productor_nombre, comprador_nombre) se duplican para rendimiento (denormalización).

---

## 🚀 CÓMO INICIALIZAR

1. Importa el componente `DatabaseSetup`:
```tsx
import { DatabaseSetup } from './components/DatabaseSetup';
```

2. Úsalo temporalmente en tu App:
```tsx
<DatabaseSetup />
```

3. Click en "Crear Tablas" → "Insertar Datos de Ejemplo"

4. ¡Listo! Ya puedes usar las APIs.