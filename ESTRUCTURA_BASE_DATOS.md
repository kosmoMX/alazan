# 📊 ESTRUCTURA COMPLETA DE BASE DE DATOS - Sistema de Manejo de Granos

## ✅ IMPLEMENTACIÓN COMPLETADA

Todas las estructuras de datos están listas para los 3 módulos principales:
- ✅ Recepción de Granos
- ✅ Recepción de Facturas  
- ✅ Pagos

---

## 🗄️ TABLAS IMPLEMENTADAS (10 TOTAL)

### 1️⃣ **RECEPCIÓN DE GRANOS** (7 tablas)

#### **tickets_bascula:{ticket}**
```typescript
{
  ticket: number,              // Número de ticket
  fecha: string,               // Fecha de entrada
  origen: string,              // Origen del grano
  productor: string,           // Nombre del productor
  tProductor: string,          // Tipo: Ejidal, Pequeño Propietario, Comunero
  comprador: string,           // Nombre del comprador
  pesoNeto: string,            // Peso neto calculado
  pesoBruto: string,           // Peso bruto en kg
  celular: string,             // Teléfono del productor
  chofer: string,              // Nombre del chofer
  placas: string,              // Placas del vehículo
  tonAprox: string,            // Toneladas aproximadas
  Has: string,                 // Hectáreas
  created_at: string,
  updated_at: string
}
```

#### **boletas:{ticket}**
```typescript
{
  numero_ticket: number,
  noBoleta: string,
  fecha: string,
  productor: string,
  telefono: string,
  placas: string,
  origen: string,
  rendimiento: string,
  cosecha: string,
  tProductor: string,
  comprador: string,
  tonsAprox: number,
  descuento: number,           // Descuento en KG/TON
  precioSugerido: number,      // Precio en MXN/TON
  precioSugeridoCodigo: string, // Código del precio (P1, P2, etc.)
  estatus: string,             // Pendiente por Autorizar, Autorizado CC, etc.
  // Datos de análisis
  humedad: number,
  impurezas: number,
  r1: number,
  r2: number,
  cafesLisos: number,
  manchados: number,
  quebMxc: number,
  helados: number,
  alimonados: number,
  revocados: number,
  sumaR2: number,
  exportacion: number,
  calibre: string,             // 18/20, 42-44, 44-46, etc.
  origenBoleta: string,        // 'analisis' o 'renegociacion'
  fechaCreacion: number,       // timestamp
  pesoBruto: string,
  created_at: string,
  updated_at: string
}
```

#### **precios_config:{id}**
```typescript
{
  id: string,                  // precio-{timestamp}
  precioBaseUSD: number,       // Precio base en USD/TON
  tipoCambio: number,          // Tipo de cambio FIX
  precioBaseMXN: number,       // Calculado: precioBaseUSD × tipoCambio
  vigenciaInicio: string,      // Fecha de inicio de vigencia
  vigenciaFin: string,         // Fecha de fin de vigencia
  descuentosPorCalibre: {      // Descuentos por calibre
    [calibre: string]: number  // Ej: "42-44": 25
  },
  created_at: string,
  updated_at: string
}
```

#### **silos:{id}**
```typescript
{
  id: string,                  // silo-{timestamp}
  numero: string,              // Número del silo
  capacidad: number,           // Capacidad en toneladas
  ubicacion: string,           // Ubicación física
  status: string,              // Disponible, En Uso, Mantenimiento
  capacidadActual: number,     // Toneladas actuales
  created_at: string,
  updated_at: string
}
```

#### **preliquidaciones:{ticket}**
```typescript
{
  ticket: number,
  fecha: string,
  productor: string,
  comprador: string,
  pesoBruto: number,           // kg
  pesoTara: number,            // kg (leído de báscula o manual)
  pesoNeto: number,            // kg (calculado: pesoBruto - pesoTara)
  impurezas: number,           // % (desde análisis) 🔒
  precio: number,              // MXN/TON (desde precio) 🔒
  importeTotal: number,        // Calculado
  descuentos: number,          // Calculados
  importeFinal: number,        // Calculado
  created_at: string,
  updated_at: string
}
```

#### **productores:{id}**
```typescript
{
  id: string,                  // prod-{timestamp}
  nombre: string,
  rfc: string,
  tipo_persona: string,        // 'fisica' o 'moral'
  telefono: string,
  email: string,
  direccion?: string,
  created_at?: string,
  updated_at?: string
}
```

#### **compradores:{id}**
```typescript
{
  id: string,                  // comp-{timestamp}
  nombre: string,
  rfc: string,
  telefono: string,
  email: string,
  created_at?: string,
  updated_at?: string
}
```

---

### 2️⃣ **RECEPCIÓN DE FACTURAS** (2 tablas)

#### **facturas:{ticket}**
```typescript
{
  ticket: number,
  fecha: string,
  rfc: string,
  productor: string,
  toneladas: number,
  netoAPagar: number,          // kg
  precio: number,              // MXN/TON
  importe: number,             // Total bruto
  aPagar: number,              // Total neto después de descuentos
  // Control de documentos
  tieneDocumentos: boolean,    // Identif., Constancia Fiscal, Opinión SAT
  tieneFacturaXML: boolean,    // XML de factura del productor
  statusFactura: string,       // PENDIENTE_DOCUMENTOS, PENDIENTE_RFC, 
                               // PENDIENTE_FACTURA_XML, LISTO_PARA_PAGO
  created_at: string,
  updated_at: string
}
```

#### **documentos:{productorId}**
```typescript
{
  productor_id: string,
  identificacion_url: string,       // URL del archivo
  constancia_fiscal_url: string,
  opinion_sat_url: string,
  acta_constitutiva_url?: string,   // Solo para personas morales
  factura_xml_url: string,
  factura_pdf_url: string,
  updated_at: string
}
```

---

### 3️⃣ **PAGOS** (1 tabla)

#### **pagos:{ticket}**
```typescript
{
  ticket: number,
  fecha: string,
  fechaSolicitud: string,
  rfc: string,
  productor: string,
  toneladas: number,
  netoAPagar: number,
  precio: number,
  importe: number,
  aPagar: number,
  // Control de pago
  statusPago: string,          // SOLICITAR, PAGO_SOLICITADO, AUTORIZADO, PAGADO
  fechaAutorizacion?: string,
  fechaPago?: string,
  folioPago?: string,
  banco: string,
  cuenta?: string,
  formaPago?: string,          // Transferencia, Cheque, etc.
  created_at: string,
  updated_at: string
}
```

---

## 🚀 ENDPOINTS API DISPONIBLES

### 📋 **General**
- `POST /make-server-fedc4f18/db/initialize` - Inicializar sistema
- `POST /make-server-fedc4f18/db/seed` - Insertar datos de ejemplo
- `GET /make-server-fedc4f18/health` - Health check

### 👥 **Productores**
- `GET /make-server-fedc4f18/productores` - Obtener todos
- `POST /make-server-fedc4f18/productores` - Crear nuevo

### 🏢 **Compradores**
- `GET /make-server-fedc4f18/compradores` - Obtener todos
- `POST /make-server-fedc4f18/compradores` - Crear nuevo

### 🎫 **Tickets de Báscula**
- `GET /make-server-fedc4f18/tickets-bascula` - Obtener todos
- `GET /make-server-fedc4f18/tickets-bascula/:ticket` - Obtener uno
- `POST /make-server-fedc4f18/tickets-bascula` - Crear nuevo
- `PUT /make-server-fedc4f18/tickets-bascula/:ticket` - Actualizar

### 📝 **Boletas**
- `GET /make-server-fedc4f18/boletas` - Obtener todas
- `GET /make-server-fedc4f18/boletas?status=Pendiente` - Filtrar por status
- `GET /make-server-fedc4f18/boletas/:ticket` - Obtener una
- `POST /make-server-fedc4f18/boletas` - Crear nueva
- `PUT /make-server-fedc4f18/boletas/:ticket` - Actualizar
- `POST /make-server-fedc4f18/boletas/:ticket/status` - Actualizar solo status

### 🔧 **Configuración de Precios**
- `GET /make-server-fedc4f18/precios-config` - Obtener todas
- `GET /make-server-fedc4f18/precios-config/:id` - Obtener una
- `POST /make-server-fedc4f18/precios-config` - Crear nueva
- `PUT /make-server-fedc4f18/precios-config/:id` - Actualizar

### 🏭 **Silos**
- `GET /make-server-fedc4f18/silos` - Obtener todos
- `POST /make-server-fedc4f18/silos` - Crear nuevo
- `PUT /make-server-fedc4f18/silos/:id` - Actualizar

### 💰 **Preliquidaciones**
- `GET /make-server-fedc4f18/preliquidaciones` - Obtener todas
- `GET /make-server-fedc4f18/preliquidaciones/:ticket` - Obtener una
- `POST /make-server-fedc4f18/preliquidaciones` - Crear nueva
- `PUT /make-server-fedc4f18/preliquidaciones/:ticket` - Actualizar

### 📄 **Facturas**
- `GET /make-server-fedc4f18/facturas` - Obtener todas
- `GET /make-server-fedc4f18/facturas?statusFactura=LISTO_PARA_PAGO` - Filtrar
- `GET /make-server-fedc4f18/facturas/:ticket` - Obtener una
- `POST /make-server-fedc4f18/facturas` - Crear nueva
- `PUT /make-server-fedc4f18/facturas/:ticket` - Actualizar
- `POST /make-server-fedc4f18/facturas/:ticket/status` - Actualizar status

### 📎 **Documentos de Productor**
- `GET /make-server-fedc4f18/documentos/:productorId` - Obtener documentos
- `POST /make-server-fedc4f18/documentos/:productorId` - Guardar/Actualizar

### 💳 **Pagos**
- `GET /make-server-fedc4f18/pagos` - Obtener todos
- `GET /make-server-fedc4f18/pagos?statusPago=AUTORIZADO` - Filtrar
- `GET /make-server-fedc4f18/pagos/:ticket` - Obtener uno
- `POST /make-server-fedc4f18/pagos` - Crear nuevo
- `PUT /make-server-fedc4f18/pagos/:ticket` - Actualizar
- `POST /make-server-fedc4f18/pagos/:ticket/status` - Actualizar status

---

## 📊 FLUJO DE DATOS COMPLETO

```
1. BÁSCULA RECEPCIÓN
   └─ Crea: tickets_bascula

2. ANÁLISIS  
   └─ Lee: tickets_bascula
   └─ Crea: boletas (con datos de análisis)

3. PRECIO
   └─ Lee: boletas (status: Pendiente por Autorizar)
   └─ Lee: precios_config
   └─ Actualiza: boletas.estatus → Autorizado CC

4. BOLETA
   └─ Lee: boletas (status: Autorizado CC)
   └─ Actualiza: boletas.estatus → Aceptado por Productor

5. VOLCADO
   └─ Lee: boletas (status: Aceptado por Productor)
   └─ Lee: silos
   └─ Actualiza: boletas.silo → asigna silo

6. PRELIQUIDACIÓN
   └─ Lee: boletas (con silo asignado)
   └─ Lee: tickets_bascula (peso bruto)
   └─ Crea: preliquidaciones

7. RECEPCIÓN DE FACTURAS
   └─ Lee: preliquidaciones
   └─ Crea: facturas
   └─ Lee/Actualiza: documentos

8. PAGOS
   └─ Lee: facturas (status: LISTO_PARA_PAGO)
   └─ Crea: pagos
   └─ Actualiza: pagos.statusPago
```

---

## 💰 COSTO: $0 USD

Todo funciona dentro del free tier de Supabase:
- ✅ 500 MB de base de datos
- ✅ 1 GB de storage para archivos
- ✅ 2 GB/mes de ancho de banda
- ✅ Sin límite de tablas o registros (dentro del límite de espacio)

---

## 🎯 SIGUIENTE PASO

Usar el componente **DatabaseSetup** en la aplicación para:
1. Inicializar el sistema KV
2. Insertar datos de ejemplo
3. Probar los endpoints desde el frontend
4. Conectar cada pantalla con su endpoint correspondiente

**Ubicación del componente:**
`/src/app/components/DatabaseSetup.tsx`

**Para activarlo:**
Agregar una opción en el menú de administración que muestre este componente.
