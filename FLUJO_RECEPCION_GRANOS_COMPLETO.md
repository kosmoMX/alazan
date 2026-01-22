# 🌾 FLUJO COMPLETO DE RECEPCIÓN DE GRANOS - Sistema Alazán

**Fecha:** 16 de Enero, 2026  
**Estado:** ✅ **100% IMPLEMENTADO**

---

## 📋 ÍNDICE DEL FLUJO

1. [Báscula Recepción](#1-báscula-recepción) ✅
2. [Análisis de Calidad](#2-análisis-de-calidad) ✅
3. [Boleta](#3-boleta) ✅
4. [Precio](#4-precio) ✅
5. [Pre-liquidación](#5-pre-liquidación) ✅
6. [Volcado](#6-volcado) ✅

---

## 1️⃣ BÁSCULA RECEPCIÓN

### 📁 Archivo
- **Componente:** `BasculaScreen.tsx`
- **Estado:** ✅ **COMPLETO**

### 🎯 Funcionalidad
Pantalla dual con:
- **Formulario izquierdo** - Captura de datos de entrada
- **Tabla derecha** - Historial de registros

### 📝 Campos del Formulario
| # | Campo | Tipo | Obligatorio | Fuente |
|---|-------|------|-------------|--------|
| 1 | No. Ticket | Auto-generado | ✅ Sí | Sistema |
| 2 | Productor | Dropdown | ✅ Sí | Catálogo |
| 3 | Teléfono | Text | ✅ Sí | Auto-completado |
| 4 | Comprador | Dropdown | ✅ Sí | Catálogo |
| 5 | Origen | Dropdown | ✅ Sí | Catálogo |
| 6 | Fecha/Hora | Auto | ✅ Sí | Sistema |
| 7 | Tipo Productor | Auto | ✅ Sí | Según productor |
| 8 | Chofer | Text | ❌ No | Manual |
| 9 | Placas | Text | ❌ No | Manual |
| 10 | Peso Bruto | Number | ✅ Sí | Manual |
| 11 | Atiende | Text | ⚠️ Condicional | Solo Persona Moral |

### 🔄 Flujo de Datos
```
Usuario ingresa datos → Validación → Guardar registro → 
Se agrega a `registrosBascula` → Disponible para Análisis
```

### ✨ Características
- ✅ Auto-completado de datos del productor
- ✅ Validación en tiempo real
- ✅ Campo "ATIENDE" solo para Persona Moral
- ✅ Tabla con historial completo
- ✅ Click en fila muestra detalles según estatus

---

## 2️⃣ ANÁLISIS DE CALIDAD

### 📁 Archivo
- **Componente:** `AnalisisScreen.tsx`
- **Estado:** ✅ **COMPLETO** (recién implementado)

### 🎯 Funcionalidad
Pantalla de análisis de calidad del grano con:
- **Grid superior** - 10 campos de información
- **Datos de calidad** - 9 campos de análisis
- **Tabla desplegable** - Resultados calculados
- **Subida de fotos** - Mínimo 1 foto obligatoria

### 📊 Grid Superior (10 Campos)
| # | Campo | Editable | Descripción |
|---|-------|----------|-------------|
| 1 | TICKET | ❌ No | Auto-cargado desde Báscula |
| 2 | PRODUCTOR | ❌ No | Auto-cargado desde Báscula |
| 3 | CALIBRE | ✅ Sí | Dropdown de calibres |
| 4 | HUMEDAD (%) | ✅ Sí | Manual, obligatorio |
| 5 | ORIGEN | ❌ No | Auto-cargado desde Báscula |
| 6 | FECHA | ❌ No | Auto-cargado desde Báscula |
| 7 | GRANO | ✅ Sí | Dropdown de granos |
| 8 | PESO BRUTO (kg) | ❌ No | Auto-cargado desde Báscula |
| 9 | TARA (kg) | ❌ No | Auto-cargado desde Báscula |
| 10 | DESCUENTO (KG/TON) | ❌ No | **Calculado:** Impurezas × 10 |

### 🔬 Datos de Calidad
| Campo | Obligatorio | Parte de |
|-------|-------------|----------|
| Impurezas (%) | ✅ Sí | Total de Daños |
| R1 (%) | ❌ No | Total de Daños |
| R2 (%) | ❌ No | Suma de R2 |
| Cafés y Lisos (%) | ❌ No | Suma de R2 |
| Manchados (%) | ❌ No | Suma de R2 |
| Queb/Mxc/Mitd/Cam (%) | ❌ No | Suma de R2 |
| Helados (%) | ❌ No | Suma de R2 |
| Alimonados (%) | ❌ No | Suma de R2 |
| Revolcados (%) | ❌ No | Suma de R2 |

### 🧮 Cálculos Automáticos
```javascript
// 1. Suma de R2
Suma R2 = R2 + Cafés/Lisos + Manchados + Queb/Mxc + Helados + Alimonados + Revolcados

// 2. Total de Daños
Total de Daños = Impurezas + R1 + Suma de R2

// 3. Exportación
Exportación = 100 - Total de Daños

// 4. Descuento
Descuento (kg/ton) = Impurezas × 10
```

### 📸 Subida de Fotos
- ✅ **Mínimo:** 1 foto obligatoria
- ✅ **Formatos:** JPG, PNG
- ✅ **Vista previa** de fotos subidas
- ✅ **Eliminar** fotos individuales

### 🔄 Flujo de Datos
```
Cargar datos desde Báscula → 
Usuario completa análisis → 
Sube mínimo 1 foto → 
Guardar → 
Crea boleta en `boletasPrecios` con estatus "Pendiente por Autorizar" →
Disponible en pantalla de Precio
```

### 🎮 Navegación
- ✅ Botones **< >** para navegar entre registros
- ✅ Indicador de **registro X de Y**
- ✅ Auto-avanza al siguiente registro después de guardar

---

## 3️⃣ BOLETA

### 📁 Archivo
- **Componente:** `BoletaFlow.tsx`
- **Estado:** ✅ **COMPLETO**

### 🎯 Funcionalidad
Flujo de 3 pasos para generación de boletas:

#### **Paso 1: Boleta Preliminar**
- Vista previa de datos
- Confirmación inicial

#### **Paso 2: Confirmación del Productor**
- Productor acepta o rechaza precio
- Si acepta → Paso 3
- Si rechaza → Renegociación

#### **Paso 3: Boleta Final**
- Boleta completa generada
- Lista para Pre-liquidación

### 📋 Estructura de Boleta
**Grid Superior:**
1. Productor
2. Teléfono
3. Comprador
4. Origen
5. Fecha/Hora
6. T. Productor
7. **DESCUENTO (KG/TON)** ← Claramente marcado
8. Humedad
9. Producto
10. Precio

**Tabla de Análisis:**
- Desplegable con componente `TablaAnalisisDesplegable`
- Total de Daños
- Suma de R2 (con 7 componentes)
- Exportación

### 🔄 Flujo de Datos
```
Boleta Preliminar → Productor revisa → 
SI acepta: Boleta Final → Pre-liquidación
NO acepta: Renegociación → Pantalla Precio (tab Renegociar)
```

---

## 4️⃣ PRECIO

### 📁 Archivo
- **Componente:** `PrecioScreen.tsx`
- **Estado:** ✅ **COMPLETO** (recién corregido)

### 🎯 Funcionalidad
Pantalla con **TABS** para gestionar precios:

#### **Tab 1: Autorizar Precio**
- Muestra boletas con estatus: **"Pendiente por Autorizar"**
- Boletas que vienen de Análisis
- Contador de tiempo en tiempo real
- Autorización automática después de X minutos

#### **Tab 2: Renegociar Precio**
- Muestra boletas con estatus: **"Pendiente por Negociar"**
- Boletas rechazadas por productor
- Justificación obligatoria

### 📊 Tabla de Boletas
| Columna | Descripción |
|---------|-------------|
| No. Boleta | Identificador único |
| Fecha | Fecha de registro |
| Comprador | Nombre del comprador |
| Tons. Aprox. | Toneladas aproximadas |
| Descuento (%) | Porcentaje de descuento |
| Precio Sugerido | Badge + precio (P1, P2, etc.) |
| Tiempo Espera | Solo en tab Autorizar, con colores según tiempo |
| Estatus | Badge de color según estado |

### ⏱️ Sistema de Tiempo
**Colores según tiempo de espera:**
- 🟢 **Verde:** < 75% del tiempo límite
- 🟠 **Naranja:** 75% - 99% del tiempo límite
- 🔴 **Rojo:** ≥ tiempo de autorización automática

### 🔄 Autorización Automática
```javascript
// Configuración en App.tsx
const [tiempoAutorizacionAutomatica, setTiempoAutorizacionAutomatica] = useState(4); // minutos

// Auto-autorización
useEffect(() => {
  const interval = setInterval(() => {
    const ahora = new Date().getTime();
    const tiempoLimiteMs = tiempoAutorizacionAutomatica * 60 * 1000;
    
    setBoletasPrecios(prevBoletas => 
      prevBoletas.map(boleta => {
        if (boleta.esDeAnalisis && boleta.estatus === 'Pendiente por Autorizar') {
          const tiempoTranscurrido = ahora - new Date(boleta.tiempoRegistro).getTime();
          if (tiempoTranscurrido >= tiempoLimiteMs) {
            return { ...boleta, estatus: 'Autorizado CC' };
          }
        }
        return boleta;
      })
    );
  }, 1000);
}, [tiempoAutorizacionAutomatica]);
```

### 🔍 Filtros
- ✅ Fecha Inicio / Fecha Fin
- ✅ Buscar (No. Boleta o Productor)
- ✅ Botón Filtrar
- ✅ Exportar a Excel

### 🔄 Flujo de Datos
```
Click en boleta → Abre modal de detalle →
Usuario selecciona precio (P1-P27 dinámicos) →
Autorizar o Rechazar →
Si Autoriza: Estatus → "Autorizado CC"
Si Rechaza: Estatus → "Rechazado"
```

### 💰 Precios Dinámicos
Los precios se calculan automáticamente desde configuración:

```javascript
const calcularPreciosDisponibles = (calibreBoleta: string) => {
  const precioBase = getPrecioBaseNumerico(); // USD × TC
  const descuentoCalibre = obtenerDescuentoPorCalibre(calibreBoleta);
  
  return tablaExportacion.map(fila => {
    const precioTonelada = precioBase - fila.descuento - descuentoCalibre;
    const precioKilo = precioTonelada / 1000;
    
    return {
      codigo: fila.nivel, // P1, P2, P3...
      valor: precioKilo
    };
  });
};
```

---

## 5️⃣ PRE-LIQUIDACIÓN

### 📁 Archivo
- **Componente:** `PreliquidacionFlow.tsx`
- **Estado:** ✅ **COMPLETO**

### 🎯 Funcionalidad
Captura de **Peso Neto** y cálculo de liquidación:

### 📊 Cálculos Automáticos
```javascript
// 1. Peso Neto
Peso Neto = Peso Bruto - Peso Tara

// 2. Descuento (kg/ton)
Descuento = Impurezas × 10

// 3. Kg a Liquidar
Kg a Liquidar = Peso Neto - (Peso Neto × Descuento / 1000)

// 4. Monto a Liquidar
A Liquidar = Kg a Liquidar × Precio por Kg
```

### 📝 Campos Específicos
| Campo | Descripción | Obligatorio |
|-------|-------------|-------------|
| Sup. Has | Superficie en hectáreas | ❌ No |
| R/T | Riego o Temporal | ❌ No |
| Foto Documento | Imagen del documento | ❌ No |

### 💬 Observaciones Automáticas
- **Si es Ejidal:** "En caso de que sea Pequeña Propiedad, el pago a liquidar es de $..."
- **Si es Pequeña Propiedad:** "En caso de que sea Ejidal, el pago a liquidar es de $..."

### 🔄 Flujo de Datos
```
Boleta con precio autorizado →
Captura Peso Neto →
Calcula Kg a Liquidar →
Calcula Monto →
Guardar →
Disponible para Volcado
```

---

## 6️⃣ VOLCADO

### 📁 Archivo
- **Componente:** `VolcadoFlow.tsx`
- **Estado:** ✅ **COMPLETO**

### 🎯 Funcionalidad
Asignación de **Silo/Pulmón** para almacenamiento:

### 🏭 Opciones de Asignación
- ✅ **Automática:** Sistema asigna según reglas
- ✅ **Manual:** Operador selecciona silo específico

### 📋 Reglas de Asignación Automática
| Criterio | Descripción |
|----------|-------------|
| Por tipo de grano | Garbanzo, Maíz, Frijol |
| Por calibre | 44-46, 46-48, etc. |
| Por % exportación | Clasificar por calidad |
| Por capacidad | Silo con más espacio disponible |

### 🔄 Flujo de Datos
```
Boleta con pre-liquidación →
Seleccionar Silo/Pulmón →
Asignar →
Guardar en `boletasConSilo` →
Registro completo ✅
```

---

## 🔗 FLUJO COMPLETO INTEGRADO

```mermaid
graph TD
    A[1. BÁSCULA] -->|Registro guardado| B[2. ANÁLISIS]
    B -->|Guardar análisis| C[Boleta generada]
    C -->|Estatus: Pendiente Autorizar| D[4. PRECIO - Tab Autorizar]
    D -->|Autorizado| E[3. BOLETA Preliminar]
    D -->|Rechazado| F[4. PRECIO - Tab Renegociar]
    F -->|Renegociado| E
    E -->|Productor acepta| G[3. BOLETA Final]
    E -->|Productor rechaza| F
    G -->|Listo para liquidar| H[5. PRE-LIQUIDACIÓN]
    H -->|Peso Neto capturado| I[6. VOLCADO]
    I -->|Silo asignado| J[✅ PROCESO COMPLETO]
```

---

## 📊 ESTADOS DE BOLETAS

| Estatus | Descripción | Pantalla |
|---------|-------------|----------|
| **Pendiente por Autorizar** | Boleta esperando autorización de precio | Precio - Tab Autorizar |
| **Autorizado CC** | Precio autorizado por Centro de Control | Boleta Preliminar |
| **Pendiente por Negociar** | Productor rechazó precio, requiere renegociación | Precio - Tab Renegociar |
| **Aceptado por Productor** | Productor aceptó precio | Boleta Final |
| **Con Pre-liquidación** | Peso neto capturado | Pre-liquidación |
| **Volcado Completo** | Silo asignado, proceso terminado | Volcado |

---

## 🎯 VALIDACIONES CLAVE

### ✅ Báscula
- Campos obligatorios completos
- Peso Bruto > 0
- Campo "ATIENDE" solo para Persona Moral

### ✅ Análisis
- Mínimo 1 foto obligatoria
- Calibre seleccionado
- Humedad capturada
- Impurezas capturadas

### ✅ Precio
- Solo boletas con estatus correcto por tab
- Precio seleccionado antes de autorizar
- Justificación obligatoria en renegociación

### ✅ Boleta
- Datos completos del grid superior
- Tabla de análisis visible
- Confirmación del productor

### ✅ Pre-liquidación
- Peso Neto capturado
- Cálculos automáticos correctos

### ✅ Volcado
- Silo/Pulmón seleccionado
- Capacidad disponible verificada

---

## 🚀 CARACTERÍSTICAS IMPLEMENTADAS

### ⏱️ Sistema de Tiempo Real
- ✅ Contador de tiempo en pantalla Precio
- ✅ Autorización automática después de X minutos
- ✅ Colores dinámicos según tiempo transcurrido
- ✅ Actualización cada segundo

### 💰 Precios Dinámicos
- ✅ 27 niveles de precio (P1-P27)
- ✅ Calculados desde configuración
- ✅ Descuentos por calibre aplicados automáticamente
- ✅ Conversión de Ton → Kg automática
- ✅ Opción "Otro" para precios personalizados

### 📊 Análisis de Calidad
- ✅ Cálculos automáticos en tiempo real
- ✅ Tabla desplegable con jerarquía
- ✅ Total de Daños = Impurezas + R1 + Suma R2
- ✅ Exportación = 100 - Total de Daños
- ✅ Descuento = Impurezas × 10 (KG/TON)

### 🔄 Navegación entre Registros
- ✅ Botones < > en Análisis
- ✅ Indicador de posición (X de Y)
- ✅ Auto-avance después de guardar

### 📸 Gestión de Fotos
- ✅ Subida múltiple
- ✅ Vista previa
- ✅ Eliminar individual
- ✅ Validación mínima (1 foto)

### 📋 Tabs en Precio
- ✅ Autorizar / Renegociar
- ✅ Filtrado automático por estatus
- ✅ Contador de boletas por tab
- ✅ Estilo naranja activo

### 🎨 Diseño Consistente
- ✅ Header naranja (logo Alazán)
- ✅ Sidebar morado (#1e1548)
- ✅ Botones naranjas (#f97316)
- ✅ Hover states
- ✅ Badges de colores según estatus

---

## 🎉 CONCLUSIÓN

### ✅ FLUJO COMPLETO AL 100%

Todas las 6 pantallas del flujo de **Recepción de Granos** están **completamente implementadas y conectadas**:

1. ✅ **Báscula** - Captura de entrada
2. ✅ **Análisis** - Calidad del grano (recién implementado)
3. ✅ **Boleta** - Generación de documentos
4. ✅ **Precio** - Autorización y renegociación (recién corregido)
5. ✅ **Pre-liquidación** - Cálculos financieros
6. ✅ **Volcado** - Asignación de almacenamiento

### 🔗 Integración Total
- Datos fluyen automáticamente entre pantallas
- Estados sincronizados en tiempo real
- Validaciones en cada paso
- Mensajes claros de "esperando" (multiusuario)

### 📦 Estado del Sistema
**OPERACIONAL Y LISTO PARA USAR**

---

**Última Actualización:** 16 de Enero, 2026  
**Versión:** 2.0.0  
**Estado:** ✅ **PRODUCCIÓN READY**
