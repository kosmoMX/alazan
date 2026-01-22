# ANÁLISIS COMPLETO - RECEPCIÓN DE GRANOS
## Identificación de Reglas y Parámetros Configurables

---

## 📋 ÍNDICE
1. [Báscula - Recepción](#1-báscula---recepción)
2. [Análisis de Calidad](#2-análisis-de-calidad)
3. [Precio](#3-precio)
4. [Boleta](#4-boleta)
5. [Pre-liquidación](#5-pre-liquidación)
6. [Volcado](#6-volcado)
7. [Validaciones Transversales](#7-validaciones-transversales)
8. [Catálogos Maestros](#8-catálogos-maestros)
9. [Resumen de Configuraciones Recomendadas](#9-resumen-de-configuraciones-recomendadas)

---

## 1. BÁSCULA - RECEPCIÓN

### 1.1 Campos del Formulario

#### **Campos Actuales:**
| # | Campo | Tipo | Obligatorio | Configurable |
|---|-------|------|-------------|--------------|
| 1 | No. Ticket | Auto-generado | Sí | ❌ No |
| 2 | Productor | Dropdown | Sí | ✅ **Catálogo** |
| 3 | Teléfono | Text | Sí | ✅ **Obligatoriedad** |
| 4 | Comprador | Dropdown | Sí | ✅ **Catálogo** |
| 5 | Origen | Dropdown | Sí | ✅ **Catálogo** |
| 6 | Fecha/Hora | Auto | Sí | ❌ No |
| 7 | Tipo Productor | Auto (según productor) | Sí | ❌ No |
| 8 | Chofer | Text | No | ✅ **Obligatoriedad** |
| 9 | Placas | Text | No | ✅ **Obligatoriedad** |
| 10 | Peso Bruto | Number | Sí | ❌ No |
| 11 | Atiende | Text | Condicional* | ✅ **Regla** |

*Solo para personas morales

#### **Configuraciones Recomendadas:**
- ✅ **Campos Obligatorios**: Permitir marcar/desmarcar qué campos son obligatorios
- ✅ **Validación de Teléfono**: Formato (10 dígitos, con/sin guiones)
- ✅ **Persona Moral - Campo "ATIENDE"**: Habilitar/deshabilitar automáticamente

### 1.2 Tipo de Productor

#### **Tipos Actuales:**
1. Ejidal
2. Pequeña Propiedad
3. Persona Moral

#### **Configuraciones Recomendadas:**
- ✅ **Catálogo de Tipos**: Agregar, editar, eliminar tipos de productor
- ✅ **Reglas por Tipo**: Definir campos adicionales según tipo
- ✅ **Campo "ATIENDE"**: Solo visible para Persona Moral

---

## 2. ANÁLISIS DE CALIDAD

### 2.1 Estructura del Análisis

#### **Componentes Actuales:**

```
TOTAL DE DAÑOS (%)
├── Impurezas (%)
├── R1 (%)
└── Suma de R2 (%)
    ├── R2 (%)
    ├── Cafés y Lisos (%)
    ├── Manchados (%)
    ├── Queb/Mxc/Mitd/Cam (%)
    ├── Helados (%)
    ├── Alimonados (%)
    └── Revolcados (%)

EXPORTACIÓN (%) = 100 - Total de Daños
```

#### **Configuraciones Recomendadas:**

| Parámetro | Tipo | Descripción | Configurable |
|-----------|------|-------------|--------------|
| **Impurezas** | % | Porcentaje de impurezas | ✅ Límite máximo |
| **R1** | % | Defectos R1 | ✅ Límite máximo |
| **R2** | % | Defectos R2 base | ✅ Límite máximo |
| **Cafés y Lisos** | % | Subcomponente de R2 | ✅ Límite máximo |
| **Manchados** | % | Subcomponente de R2 | ✅ Límite máximo |
| **Queb/Mxc/Mitd/Cam** | % | Subcomponente de R2 | ✅ Límite máximo |
| **Helados** | % | Subcomponente de R2 | ✅ Límite máximo |
| **Alimonados** | % | Subcomponente de R2 | ✅ Límite máximo |
| **Revolcados** | % | Subcomponente de R2 | ✅ Límite máximo |
| **Total de Daños** | % | Suma total calculada | ✅ Límite máximo aceptable |
| **Exportación** | % | 100 - Total Daños | ✅ Mínimo aceptable |

### 2.2 Calibres

#### **Calibres Actuales:**
- 44-46
- 46-48
- 48-50
- Otros...

#### **Configuraciones Recomendadas:**
- ✅ **Catálogo de Calibres**: Agregar, editar, eliminar calibres
- ✅ **Descuento por Calibre**: Vincular con tabla de descuentos (ya existe en "Reglas de Precio")
- ✅ **Calibre por Defecto**: Definir calibre inicial

### 2.3 Humedad

#### **Configuraciones Recomendadas:**
- ✅ **Rango de Humedad Aceptable**: Mínimo y máximo (ej: 10% - 14%)
- ✅ **Humedad Óptima**: Valor ideal (ej: 12%)
- ✅ **Alerta de Humedad Alta**: Umbral para generar alerta (ej: > 13%)

---

## 3. PRECIO

### 3.1 Configuración de Precio Base

#### **Parámetros Actuales:**
| Parámetro | Valor Actual | Configurable |
|-----------|--------------|--------------|
| Precio BASE USD/TON | $1,000 USD | ✅ Sí (ya existe) |
| Tipo de Cambio FIX | $20.50 MXN | ✅ Sí (ya existe) |
| Precio BASE MXN/TON | $20,500 MXN | ❌ Calculado |
| Fecha FIX Aplicada | 07/01/2026 | ✅ Sí (ya existe) |

**Fórmula:** `Precio BASE MXN/TON = Precio BASE USD/TON × Tipo de Cambio FIX`

### 3.2 Descuentos por Calibre

#### **Tabla Actual (ya existe en "Reglas de Precio"):**
| Calibre | Descuento (MXN/Ton) |
|---------|---------------------|
| 34-36 | $2,000.00 |
| 36-38 | $1,500.00 |
| 38-40 | $1,200.00 |
| 40-42 | $800.00 |
| 42-44 | $500.00 |
| 44-46 | $0.00 |
| 46-48 | $0.00 |
| 48-50 | $0.00 |

✅ **Ya es configurable** en la pestaña "Reglas de Precio"

### 3.3 Cálculo de Descuento por Impurezas

#### **Fórmula Actual:**
```
Descuento (kg/ton) = Impurezas (%) × 10
```

**Ejemplo:**
- Impurezas = 3.2%
- Descuento = 3.2 × 10 = 32.00 kg/ton

#### **Configuraciones Recomendadas:**
- ✅ **Factor de Multiplicación**: Permitir cambiar el factor "10" a otro valor
- ✅ **Fórmula Personalizada**: Permitir definir fórmulas diferentes
- ✅ **Descuento Máximo**: Límite superior del descuento

### 3.4 Autorización de Precios

#### **Configuraciones Recomendadas:**
- ✅ **Roles con Permiso de Autorizar**: Definir qué puestos pueden autorizar precios
- ✅ **Límite de Precio Sin Autorización**: Hasta qué monto no requiere autorización
- ✅ **Renegociación**: Habilitar/deshabilitar opción de renegociar
- ✅ **Intentos de Renegociación**: Número máximo de renegociaciones permitidas

---

## 4. BOLETA

### 4.1 Estructura de la Boleta

#### **Grid Superior (10 Campos):**
| # | Campo | Fuente | Configurable |
|---|-------|--------|--------------|
| 1 | Productor | Báscula | ❌ No |
| 2 | Teléfono | Báscula | ❌ No |
| 3 | Comprador | Báscula | ❌ No |
| 4 | Origen | Báscula | ❌ No |
| 5 | Fecha/Hora | Báscula | ❌ No |
| 6 | T. Productor | Báscula | ❌ No |
| 7 | **DESCUENTO (KG/TON)** | Cálculo | ✅ **Formato** |
| 8 | Humedad | Análisis | ❌ No |
| 9 | Producto | Manual | ✅ **Catálogo** |
| 10 | Precio | Precio | ❌ No |

#### **Campos Adicionales:**
| # | Campo | Tipo | Configurable |
|---|-------|------|--------------|
| 11 | Denominación | Dropdown | ✅ **Catálogo** |
| 12 | Cosecha | Dropdown | ✅ **Catálogo** |
| 13 | Total Granos | Number | ❌ No |
| 14 | Exportación | % Calculado | ❌ No |
| 15 | Calidad B2 | Text/Dropdown | ✅ **Catálogo** |
| 16 | Calibre | Análisis | ❌ No |

#### **Configuraciones Recomendadas:**
- ✅ **Formato de Descuento**: Siempre mostrar "KG/TON" claramente
- ✅ **Tabla de Análisis**: Expandida por defecto o colapsada
- ✅ **Campos Visibles/Ocultos**: Permitir ocultar campos no utilizados
- ✅ **Orden de Campos**: Permitir reorganizar el orden

### 4.2 Firmas Digitales

#### **Configuraciones Recomendadas:**
- ✅ **Firmas Requeridas**: Productor, Comprador, Supervisor, etc.
- ✅ **Método de Firma**: Firma digital, captura de firma, PIN
- ✅ **Almacenamiento**: Guardar imagen de firma

---

## 5. PRE-LIQUIDACIÓN

### 5.1 Cálculos Automáticos

#### **Fórmulas Actuales:**

```javascript
// 1. Peso Neto
Peso Neto = Peso Bruto - Peso Tara

// 2. Descuento
Descuento (kg/ton) = Impurezas (%) × 10

// 3. Kg a Liquidar
Kg a Liquidar = Peso Neto - (Peso Neto × Descuento / 1000)

// 4. A Liquidar
A Liquidar = Kg a Liquidar × Precio por Kg
```

#### **Configuraciones Recomendadas:**

| Parámetro | Descripción | Configurable |
|-----------|-------------|--------------|
| **Factor de Descuento** | Multiplicador para impurezas (actual: 10) | ✅ Sí |
| **Unidad de Descuento** | kg/ton (fija) | ❌ No |
| **Redondeo** | Decimales para cálculos | ✅ Sí (0, 2, 4 decimales) |

### 5.2 Observaciones Automáticas

#### **Mensajes Actuales:**
- **Si es Ejidal**: "En caso de que sea Pequeña Propiedad, el pago a liquidar es de $..."
- **Si es Pequeña Propiedad**: "En caso de que sea Ejidal, el pago a liquidar es de $..."

#### **Configuraciones Recomendadas:**
- ✅ **Plantillas de Observaciones**: Definir plantillas por tipo de productor
- ✅ **Variables Dinámicas**: {monto}, {tipo_productor}, {fecha}, etc.
- ✅ **Observaciones Personalizadas**: Permitir agregar observaciones manuales

### 5.3 Campos Específicos

#### **Campos Actuales:**
| Campo | Descripción | Obligatorio | Configurable |
|-------|-------------|-------------|--------------|
| **Sup. Has** | Superficie en hectáreas | No | ✅ **Obligatoriedad** |
| **R/T** | Riego o Temporal | No | ✅ **Obligatoriedad, Catálogo** |
| **Foto Documento** | Imagen del documento | No | ✅ **Obligatoriedad** |

#### **Configuraciones Recomendadas:**
- ✅ **Catálogo R/T**: Opciones personalizables (Riego, Temporal, Mixto, etc.)
- ✅ **Validación de Sup. Has**: Rango mínimo y máximo
- ✅ **Formato de Foto**: JPG, PNG, PDF, tamaño máximo

---

## 6. VOLCADO

### 6.1 Asignación de Silos

#### **Opciones Actuales:**
- ✅ Asignación automática de silo
- ✅ Asignación manual

#### **Reglas de Asignación Automática:**
| Criterio | Descripción | Configurable |
|----------|-------------|--------------|
| **Por tipo de grano** | Garbanzo, Maíz, Frijol, etc. | ✅ Habilitar/Deshabilitar |
| **Por calibre** | 44-46, 46-48, etc. | ✅ Habilitar/Deshabilitar |
| **Por % exportación** | Clasificar por calidad | ✅ Habilitar/Deshabilitar |
| **Por capacidad disponible** | Silo con más espacio | ✅ Habilitar/Deshabilitar |

#### **Configuraciones Recomendadas:**
- ✅ **Prioridad de Reglas**: Definir orden de aplicación de criterios
- ✅ **Silos Disponibles**: Catálogo de silos con capacidad
- ✅ **Alerta de Capacidad**: Umbral para advertencia (ej: 80%)
- ✅ **Restricciones**: No mezclar ciertos calibres o calidades

---

## 7. VALIDACIONES TRANSVERSALES

### 7.1 Campos Obligatorios vs Opcionales

#### **Sistema de Validación:**
- ✅ Permitir configurar qué campos son obligatorios en cada etapa
- ✅ Mensajes de error personalizables
- ✅ Validación en tiempo real vs al guardar

### 7.2 Validación de RFC

#### **Configuraciones Recomendadas:**
- ✅ **Formato**: Validar formato correcto (13 caracteres para personas físicas, 12 para morales)
- ✅ **Verificación SAT**: Conectar con API del SAT para validar existencia
- ✅ **RFC Repetido**: Permitir/No permitir RFC duplicados

### 7.3 Persona Moral - Campo "ATIENDE"

#### **Regla Actual:**
- Si el productor es **Persona Moral**, se habilita el campo **"ATIENDE"**
- El campo debe aparecer en:
  * Báscula
  * Boleta
  * Pre-liquidación
  * Información del productor

#### **Configuraciones Recomendadas:**
- ✅ **Obligatoriedad**: Campo obligatorio para personas morales
- ✅ **Catálogo de Representantes**: Guardar histórico de representantes por empresa
- ✅ **Validación**: Verificar que el representante tenga poder notarial

### 7.4 Status del Flujo

#### **Estados Actuales:**
1. **sin_precio**: Registro creado, pendiente de autorización de precio
2. **precio_autorizado**: Precio autorizado, pendiente de aceptación del productor
3. **precio_aceptado**: Productor aceptó el precio, listo para boleta/pre-liquidación
4. **en_renegociacion**: Productor rechazó el precio, en proceso de renegociación

#### **Configuraciones Recomendadas:**
- ✅ **Estados Personalizables**: Agregar/modificar estados del flujo
- ✅ **Transiciones Permitidas**: Definir qué estados pueden cambiar a cuáles
- ✅ **Notificaciones**: Alertas automáticas en cambios de estado
- ✅ **Bloqueos**: Impedir modificaciones en ciertos estados

---

## 8. CATÁLOGOS MAESTROS

### 8.1 Catálogo de Productores

#### **Campos Actuales:**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| Nombre Productor | Text | Nombre completo o razón social |
| RFC | Text | Registro Federal de Contribuyentes |
| Tipo | Select | Física / Moral |
| Teléfono | Text | Teléfono de contacto |
| Banco | Select | Banco para pagos |
| Cuenta | Text | Número de cuenta bancaria |
| Atiende | Text | Representante (solo personas morales) |

#### **Configuraciones Recomendadas:**
- ✅ **Campos Adicionales**: Dirección, email, contacto alternativo
- ✅ **Validación de RFC**: Formato y verificación SAT
- ✅ **Historial**: Registro de todas las entregas del productor
- ✅ **Status**: Activo/Inactivo
- ✅ **Notas**: Campo libre para observaciones

### 8.2 Catálogo de Orígenes

#### **Ejemplos Actuales:**
- Mocorito
- Est. Naranjo
- La Noría Moc
- Puebla

#### **Configuraciones Recomendadas:**
- ✅ **Agregar/Editar/Eliminar**: Gestión completa del catálogo
- ✅ **Municipio/Estado**: Campos adicionales de ubicación
- ✅ **Coordenadas**: Latitud/Longitud para mapeo
- ✅ **Status**: Activo/Inactivo

### 8.3 Catálogo de Compradores

#### **Ejemplos Actuales:**
- Abelardo
- Edgar

#### **Configuraciones Recomendadas:**
- ✅ **Nombre Completo**: Nombre del comprador
- ✅ **ID de Usuario**: Vincular con cuenta de usuario
- ✅ **Límite de Compra**: Monto máximo autorizado
- ✅ **Zona Asignada**: Regiones donde puede operar
- ✅ **Status**: Activo/Inactivo

### 8.4 Catálogo de Productos

#### **Ejemplos:**
- Garbanzo
- Maíz
- Frijol
- Trigo

#### **Configuraciones Recomendadas:**
- ✅ **Nombre del Producto**: Garbanzo, Maíz, etc.
- ✅ **Variedad**: Blanco Sinaloa, Amarillo, Negro, etc.
- ✅ **Calibres Aplicables**: Qué calibres aplican para este producto
- ✅ **Parámetros de Análisis**: Qué componentes de análisis aplican
- ✅ **Status**: Activo/Inactivo

### 8.5 Catálogo de Calibres

#### **Ejemplos Actuales:**
- 34-36
- 36-38
- 38-40
- 40-42
- 42-44
- 44-46
- 46-48
- 48-50

#### **Configuraciones Recomendadas:**
- ✅ **Rango**: Tamaño mínimo y máximo
- ✅ **Descuento Asociado**: Vinculado con tabla de descuentos
- ✅ **Calidad**: Premium, Estándar, Bajo
- ✅ **Status**: Activo/Inactivo

### 8.6 Catálogo de Denominaciones

#### **Configuraciones Recomendadas:**
- ✅ **Nombre**: Denominación de origen
- ✅ **Descripción**: Detalles de la denominación
- ✅ **Región**: Zona geográfica aplicable
- ✅ **Status**: Activo/Inactivo

### 8.7 Catálogo de Cosechas

#### **Ejemplos:**
- Primavera 2025
- Otoño 2025
- Ciclo 2025-2026

#### **Configuraciones Recomendadas:**
- ✅ **Nombre de Cosecha**: Identificador único
- ✅ **Fecha Inicio/Fin**: Periodo de la cosecha
- ✅ **Status**: Actual/Histórica
- ✅ **Producto**: A qué producto aplica

### 8.8 Catálogo de R/T (Riego/Temporal)

#### **Opciones Actuales:**
- Riego
- Temporal

#### **Configuraciones Recomendadas:**
- ✅ **Agregar Opciones**: Mixto, Goteo, etc.
- ✅ **Descripción**: Detalles del tipo de riego
- ✅ **Status**: Activo/Inactivo

---

## 9. RESUMEN DE CONFIGURACIONES RECOMENDADAS

### 9.1 ALTA PRIORIDAD ⭐⭐⭐

| # | Configuración | Categoría | Impacto |
|---|---------------|-----------|---------|
| 1 | **Catálogo de Productores** | Catálogos | Alto - Base de toda la operación |
| 2 | **Catálogo de Calibres + Descuentos** | Precio | Alto - Afecta cálculos financieros |
| 3 | **Factor de Descuento por Impurezas** | Precio | Alto - Afecta liquidaciones |
| 4 | **Límites de Calidad (Total Daños, Exportación)** | Análisis | Alto - Control de calidad |
| 5 | **Precio BASE y Tipo de Cambio** | Precio | Alto - Ya implementado ✅ |
| 6 | **Campos Obligatorios por Etapa** | Validación | Alto - Integridad de datos |
| 7 | **Catálogo de Orígenes** | Catálogos | Alto - Trazabilidad |
| 8 | **Catálogo de Compradores** | Catálogos | Alto - Control de compras |
| 9 | **Reglas de Asignación de Silos** | Volcado | Alto - Optimización de bodega |
| 10 | **Roles con Permiso de Autorizar Precios** | Precio | Alto - Seguridad y control |

### 9.2 MEDIA PRIORIDAD ⭐⭐

| # | Configuración | Categoría | Impacto |
|---|---------------|-----------|---------|
| 11 | **Validación de RFC** | Validación | Medio - Cumplimiento fiscal |
| 12 | **Catálogo de Productos** | Catálogos | Medio - Escalabilidad |
| 13 | **Rangos de Humedad Aceptable** | Análisis | Medio - Control de calidad |
| 14 | **Plantillas de Observaciones** | Pre-liquidación | Medio - Estandarización |
| 15 | **Catálogo R/T (Riego/Temporal)** | Pre-liquidación | Medio - Clasificación |
| 16 | **Campos Visibles/Ocultos en Boleta** | Boleta | Medio - Personalización |
| 17 | **Firmas Digitales** | Boleta | Medio - Validación legal |
| 18 | **Límite de Renegociaciones** | Precio | Medio - Control de proceso |
| 19 | **Catálogo de Denominaciones** | Catálogos | Medio - Marketing |
| 20 | **Catálogo de Cosechas** | Catálogos | Medio - Trazabilidad temporal |

### 9.3 BAJA PRIORIDAD ⭐

| # | Configuración | Categoría | Impacto |
|---|---------------|-----------|---------|
| 21 | **Redondeo de Decimales** | Pre-liquidación | Bajo - Estético |
| 22 | **Formato de Foto** | Pre-liquidación | Bajo - Técnico |
| 23 | **Orden de Campos en Boleta** | Boleta | Bajo - UX |
| 24 | **Tabla de Análisis Expandida/Colapsada** | Boleta | Bajo - UX |
| 25 | **Notificaciones de Cambio de Estado** | Validación | Bajo - Nice to have |

---

## 10. IMPLEMENTACIÓN SUGERIDA

### FASE 1: Catálogos Base (Semana 1-2)
1. ✅ Catálogo de Productores
2. ✅ Catálogo de Orígenes
3. ✅ Catálogo de Compradores
4. ✅ Catálogo de Calibres
5. ✅ Catálogo de Productos

### FASE 2: Reglas de Precio (Semana 3)
1. ✅ Factor de Descuento por Impurezas (configurable)
2. ✅ Descuentos por Calibre (ya existe, verificar integración)
3. ✅ Roles con Permiso de Autorizar
4. ✅ Límite de Renegociaciones

### FASE 3: Análisis y Validaciones (Semana 4)
1. ✅ Límites de Calidad (Total Daños, Exportación, Humedad)
2. ✅ Validación de RFC
3. ✅ Campos Obligatorios por Etapa
4. ✅ Regla de "ATIENDE" para Personas Morales

### FASE 4: Volcado y Pre-liquidación (Semana 5)
1. ✅ Reglas de Asignación de Silos
2. ✅ Plantillas de Observaciones
3. ✅ Catálogo R/T
4. ✅ Validación de Sup. Has

### FASE 5: Boleta y Personalización (Semana 6)
1. ✅ Campos Visibles/Ocultos
2. ✅ Firmas Digitales
3. ✅ Catálogo de Denominaciones y Cosechas

---

## 11. ESTRUCTURA PROPUESTA PARA LA PESTAÑA DE CONFIGURACIÓN

### **Configuración > Recepción de Granos**

```
┌─────────────────────────────────────────────────────────┐
│  CONFIGURACIÓN DE RECEPCIÓN DE GRANOS                   │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  📋 1. CATÁLOGOS MAESTROS                               │
│     ├── Productores                                     │
│     ├── Orígenes                                        │
│     ├── Compradores                                     │
│     ├── Productos                                       │
│     ├── Calibres                                        │
│     ├── Denominaciones                                  │
│     ├── Cosechas                                        │
│     └── Riego/Temporal (R/T)                           │
│                                                          │
│  🔬 2. PARÁMETROS DE ANÁLISIS                           │
│     ├── Límites de Calidad                             │
│     │   ├── Total Daños Máximo: [___]%                 │
│     │   ├── Exportación Mínima: [___]%                 │
│     │   ├── Impurezas Máximas: [___]%                  │
│     │   ├── R1 Máximo: [___]%                          │
│     │   └── Suma R2 Máxima: [___]%                     │
│     │                                                    │
│     └── Humedad                                         │
│         ├── Humedad Mínima: [___]%                     │
│         ├── Humedad Máxima: [___]%                     │
│         ├── Humedad Óptima: [___]%                     │
│         └── Alerta si Humedad > [___]%                 │
│                                                          │
│  💰 3. CÁLCULOS DE PRECIO Y DESCUENTO                   │
│     ├── Factor de Descuento por Impurezas              │
│     │   Descuento = Impurezas × [___] kg/ton          │
│     │                                                    │
│     ├── Autorización de Precios                        │
│     │   ├── Roles Autorizados: [Seleccionar...]       │
│     │   └── Renegociaciones Permitidas: [___]          │
│     │                                                    │
│     └── Redondeo                                        │
│         └── Decimales en Cálculos: [0/2/4]            │
│                                                          │
│  🚛 4. VOLCADO Y SILOS                                  │
│     ├── [✓] Asignación automática de silo             │
│     ├── Reglas de Asignación                          │
│     │   ├── [✓] Por tipo de grano                     │
│     │   ├── [✓] Por calibre                           │
│     │   ├── [ ] Por % exportación                      │
│     │   └── [✓] Por capacidad disponible              │
│     │                                                    │
│     └── Alerta de Capacidad al: [___]%                 │
│                                                          │
│  📝 5. CAMPOS OBLIGATORIOS                              │
│     ├── Báscula                                         │
│     │   ├── [✓] Productor                              │
│     │   ├── [✓] Teléfono                               │
│     │   ├── [ ] Chofer                                 │
│     │   ├── [ ] Placas                                 │
│     │   └── [✓] Atiende (si es Persona Moral)        │
│     │                                                    │
│     └── Pre-liquidación                                 │
│         ├── [ ] Sup. Has                               │
│         ├── [ ] R/T                                     │
│         └── [ ] Foto de Documento                      │
│                                                          │
│  ✍️ 6. PLANTILLAS Y OBSERVACIONES                      │
│     ├── Observaciones para Ejidal:                     │
│     │   [Texto personalizable...]                      │
│     │                                                    │
│     └── Observaciones para Pequeña Propiedad:          │
│         [Texto personalizable...]                      │
│                                                          │
│  ✅ 7. VALIDACIONES                                     │
│     ├── [✓] Validar formato de RFC                    │
│     ├── [✓] Verificar RFC contra SAT                  │
│     ├── [✓] Validar formato de teléfono (10 dígitos) │
│     └── [✓] Habilitar campo "ATIENDE" para P. Morales│
│                                                          │
│  [        GUARDAR CONFIGURACIÓN        ]               │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## CONCLUSIÓN

Este análisis identifica **25+ parámetros configurables** en el módulo de Recepción de Granos, organizados en:

- ✅ **8 Catálogos Maestros**
- ✅ **15 Parámetros de Análisis y Calidad**
- ✅ **5 Reglas de Precio y Descuento**
- ✅ **4 Reglas de Volcado**
- ✅ **10+ Validaciones y Campos Obligatorios**

La implementación por fases permite:
1. Establecer catálogos base primero
2. Configurar reglas de negocio críticas
3. Agregar validaciones y personalización
4. Optimizar UX y funcionalidades avanzadas

**Total estimado: 6 semanas de implementación**

---

**Fecha de Análisis:** 7 de enero de 2026  
**Versión:** 1.0  
**Estado:** Pendiente de aprobación
