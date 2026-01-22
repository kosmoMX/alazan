# Historia de Usuario: Precios Dinámicos en Autorizar Precio

## Historia de Usuario

**Como** usuario del sistema que autoriza precios de granos  
**Quiero** que los precios disponibles se calculen automáticamente desde la configuración del sistema  
**Para que** los precios en la pantalla de autorización reflejen siempre los valores actuales configurados sin duplicar información

---

## Contexto

Anteriormente, la pantalla "Autorizar Precio" tenía valores de precios hardcodeados (P1=19.00, P2=18.85, etc.) que no reflejaban la configuración real del sistema. Esta mejora conecta la pantalla de autorización con la tabla de configuración de precios (PARAMETRO_EXPORTACION), calculando dinámicamente los precios según el calibre de cada boleta.

---

## Criterios de Aceptación

### ✅ Cálculo Dinámico de Precios

1. **Fuente de Datos**
   - Los precios se calculan desde `tablaExportacion` (P1-P27)
   - Se usa la configuración de `precioBaseUSD` y `tipoCambioFIX`
   - Se aplica el descuento del calibre correspondiente a cada boleta

2. **Fórmula de Cálculo**
   ```
   Precio por Kilo = ((Precio BASE USD × Tipo de Cambio FIX) - Descuento por Nivel - Descuento por Calibre) / 1000
   ```

3. **Conversión de Unidades**
   - Configuración: Precios en **$/Tonelada**
   - Autorización: Precios en **$/Kilo** (dividido entre 1000)
   - Ejemplo: $43,050.00/Ton → $43.05/Kg

### ✅ Selección de Calibre

1. **Calibre de Boleta**
   - Si existe `selectedBoleta?.calibre`, se usa ese calibre
   - Si no existe, se usa el calibre seleccionado en configuración (`calibreSeleccionado`)

2. **Precios Personalizados por Boleta**
   - Cada boleta puede tener un calibre diferente
   - Los precios se recalculan según el calibre específico
   - Dos boletas con diferente calibre mostrarán precios diferentes

### ✅ Niveles de Precio Disponibles

1. **Todos los Niveles**
   - Se muestran todos los niveles P1-P27 de la tabla de exportación
   - Cada nivel tiene su precio calculado dinámicamente
   - Se mantiene la opción "Otro" para precios personalizados

2. **Identificación Visual**
   - Precio sugerido: fondo naranja
   - Precio seleccionado: fondo azul claro
   - Otros precios: hover gris

---

## Estructura Técnica

### Función Principal: `calcularPreciosDisponibles`

```typescript
const calcularPreciosDisponibles = (calibreBoleta: string = '44-46') => {
  const precioBase = getPrecioBaseNumerico(); // USD × TC
  const descuentoCalibre = parseFloat(obtenerDescuentoPorCalibre(calibreBoleta).replace(/,/g, '')) || 0;
  
  // Generar precios para todos los niveles de la tabla de exportación
  const preciosCalculados = tablaExportacion.map((fila) => {
    const precioTonelada = precioBase - fila.descuento - descuentoCalibre;
    const precioKilo = precioTonelada / 1000; // Convertir de $/Ton a $/Kg
    
    return {
      codigo: fila.nivel,
      valor: precioKilo
    };
  });
  
  // Agregar opción "Otro"
  preciosCalculados.push({ codigo: 'Otro', valor: 0 });
  
  return preciosCalculados;
};
```

### Array Dinámico de Precios

```typescript
// Calcular precios disponibles (usará el calibre de la boleta seleccionada si existe)
const preciosDisponibles = calcularPreciosDisponibles(
  selectedBoleta?.calibre || calibreSeleccionado
);
```

**Antes (Hardcodeado):**
```typescript
const preciosDisponibles = [
  { codigo: 'P1', valor: 19.00 },
  { codigo: 'P2', valor: 18.85 },
  { codigo: 'P3', valor: 18.55 },
  // ... valores fijos
];
```

**Ahora (Dinámico):**
```typescript
const preciosDisponibles = calcularPreciosDisponibles(selectedBoleta?.calibre || calibreSeleccionado);
// Genera automáticamente todos los niveles P1-P27 con precios calculados
```

---

## Ejemplo de Cálculo

### Configuración del Sistema

```
Precio BASE USD/TON: $2,100.00
Tipo de Cambio FIX: 20.50
Precio BASE MXN/TON: $43,050.00
```

### Tabla de Descuentos por Calibre

| Calibre | Descuento |
|---------|-----------|
| 44-46   | $0.00     |
| 46-48   | $500.00   |
| 48-50   | $2,000.00 |
| 50-52   | $3,000.00 |
| 52-54   | $3,500.00 |

### Tabla de Descuentos por Nivel

| Nivel | Descuento por Nivel |
|-------|---------------------|
| P1    | $0.00              |
| P2    | $200.00            |
| P3    | $400.00            |
| P4    | $600.00            |
| ...   | ...                |

### Cálculo para Boleta con Calibre 44-46

```
Nivel P1:
  Precio Tonelada = ($2,100 × 20.50) - $0 - $0 = $43,050.00
  Precio Kilo = $43,050.00 / 1000 = $43.05

Nivel P2:
  Precio Tonelada = ($2,100 × 20.50) - $200 - $0 = $42,850.00
  Precio Kilo = $42,850.00 / 1000 = $42.85

Nivel P3:
  Precio Tonelada = ($2,100 × 20.50) - $400 - $0 = $42,650.00
  Precio Kilo = $42,650.00 / 1000 = $42.65
```

### Cálculo para Boleta con Calibre 48-50

```
Nivel P1:
  Precio Tonelada = ($2,100 × 20.50) - $0 - $2,000 = $41,050.00
  Precio Kilo = $41,050.00 / 1000 = $41.05

Nivel P2:
  Precio Tonelada = ($2,100 × 20.50) - $200 - $2,000 = $40,850.00
  Precio Kilo = $40,850.00 / 1000 = $40.85

Nivel P3:
  Precio Tonelada = ($2,100 × 20.50) - $400 - $2,000 = $40,650.00
  Precio Kilo = $40,650.00 / 1000 = $40.65
```

---

## Flujo de Datos

```
┌──────────────────────────────────────────────────────────────┐
│  CONFIGURACIÓN DEL SISTEMA                                   │
│  • Precio BASE USD/TON                                       │
│  • Tipo de Cambio FIX                                        │
│  • Tabla de Calibres (descuentos)                            │
│  • Tabla de Exportación (P1-P27, descuentos por nivel)      │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│  AUTORIZAR PRECIO - Usuario selecciona boleta               │
│  • Boleta tiene calibre específico (ej: 48-50)              │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│  calcularPreciosDisponibles(calibreBoleta)                  │
│  1. Obtiene precio base: USD × TC                           │
│  2. Busca descuento del calibre en tablaCalibre             │
│  3. Para cada nivel P1-P27:                                 │
│     a. Calcula: precioBase - descNivel - descCalibre        │
│     b. Divide entre 1000 (Ton → Kg)                         │
│     c. Crea objeto { codigo, valor }                        │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│  PANEL PRECIO - Muestra lista de precios                    │
│  • P1: $41.05 (calibre 48-50)                               │
│  • P2: $40.85                                               │
│  • P3: $40.65                                               │
│  • ...                                                       │
│  • Otro: (input personalizado)                              │
└──────────────────────────────────────────────────────────────┘
```

---

## Impacto en Pantallas

### Pantalla: Autorizar Precio (Lista)
**Cambio:** Ninguno visible
**Detalle:** Los precios sugeridos ahora se calculan dinámicamente

### Pantalla: Autorizar Precio (Detalle)
**Cambio:** Panel "PRECIO" muestra valores dinámicos
**Beneficio:** 
- Precios siempre actualizados
- Refleja configuración en tiempo real
- Se adapta al calibre de cada boleta

---

## Ventajas de la Implementación

### 1. **Consistencia de Datos**
- ✅ Una sola fuente de verdad (configuración)
- ✅ No hay discrepancia entre configuración y autorización
- ✅ Cambios en configuración se reflejan inmediatamente

### 2. **Flexibilidad**
- ✅ Soporte para todos los niveles P1-P27
- ✅ Precios personalizados por calibre
- ✅ Fácil agregar nuevos niveles o calibres

### 3. **Precisión**
- ✅ Cálculos automáticos sin errores manuales
- ✅ Conversión exacta Ton → Kg
- ✅ Aplicación correcta de descuentos

### 4. **Mantenibilidad**
- ✅ No requiere actualizar múltiples lugares
- ✅ Código más limpio y modular
- ✅ Fácil de entender y mantener

---

## Comparación: Antes vs Ahora

| Aspecto | Antes | Ahora |
|---------|-------|-------|
| **Precios** | Hardcodeados (15 niveles) | Dinámicos (27 niveles) |
| **Actualización** | Manual en código | Automática desde config |
| **Calibre** | No considerado | Personalizado por boleta |
| **Conversión** | Manual (¿correcta?) | Automática ÷ 1000 |
| **Mantenimiento** | Duplicar valores | Cambio centralizado |
| **Niveles** | P1-P15 + Otro | P1-P27 + Otro |

---

## Casos de Uso

### Caso 1: Cambio de Tipo de Cambio

**Escenario:**
1. Administrador cambia TC de 20.50 a 21.00 en configuración
2. Usuario abre "Autorizar Precio"

**Resultado:**
- ✅ Todos los precios se recalculan automáticamente
- ✅ No se requiere cambiar código
- ✅ Precios reflejan el nuevo TC instantáneamente

### Caso 2: Ajuste de Descuento por Nivel

**Escenario:**
1. Se modifica descuento de P5 de $800 a $1,000
2. Usuario autoriza boleta nueva

**Resultado:**
- ✅ Precio P5 se actualiza: $42.25/Kg → $42.05/Kg
- ✅ Todos los demás niveles permanecen igual
- ✅ Cambio visible inmediatamente

### Caso 3: Boletas con Diferentes Calibres

**Escenario:**
1. Boleta A tiene calibre 44-46 (sin descuento)
2. Boleta B tiene calibre 50-52 (descuento $3,000)

**Resultado Boleta A:**
- P1: $43.05/Kg
- P2: $42.85/Kg

**Resultado Boleta B:**
- P1: $40.05/Kg
- P2: $39.85/Kg

---

## Validaciones y Casos Especiales

### 1. Sin Calibre en Boleta
```typescript
// Usa calibreSeleccionado de configuración (44-46 por defecto)
calcularPreciosDisponibles(selectedBoleta?.calibre || calibreSeleccionado)
```

### 2. Valores Inválidos en Configuración
```typescript
// getPrecioBaseNumerico retorna 0 si USD o TC no son válidos
if (!isNaN(usd) && !isNaN(tc) && usd > 0 && tc > 0) {
  return usd * tc;
}
return 0; // Precio base = 0
```

### 3. Calibre No Encontrado
```typescript
// obtenerDescuentoPorCalibre retorna '0.00' si no encuentra el calibre
const item = tablaCalibre.find(c => c.calibre === calibre);
return item ? item.descuento.toLocaleString(...) : '0.00';
```

---

## Ubicación en el Código

**Función de cálculo:**
- Líneas 367-387 (después de `getPrecioBaseNumerico`)

**Declaración del array:**
- Línea 390: `const preciosDisponibles = calcularPreciosDisponibles(...)`

**Uso en renderizado:**
- Línea 3058-3089: Panel PRECIO en Autorizar Precio (Detalle)

---

## Dependencias

Esta funcionalidad depende de:
1. ✅ `tablaExportacion` (niveles P1-P27 con descuentos)
2. ✅ `tablaCalibre` (calibres con descuentos)
3. ✅ `precioBaseUSD` (precio base en dólares)
4. ✅ `tipoCambioFIX` (tipo de cambio)
5. ✅ `getPrecioBaseNumerico()` (función auxiliar)
6. ✅ `obtenerDescuentoPorCalibre()` (función auxiliar)

---

## Pruebas Sugeridas

### Test 1: Verificar Cálculo Básico
1. Configurar USD=$2,100, TC=20.50
2. Calibre 44-46 (sin descuento)
3. Verificar P1 = $43.05/Kg

### Test 2: Verificar Descuento por Calibre
1. Configurar calibre 48-50 (descuento $2,000)
2. Verificar P1 = $41.05/Kg
3. Diferencia debe ser exactamente $2.00/Kg

### Test 3: Verificar Actualización en Tiempo Real
1. Modificar descuento de P3 en configuración
2. Abrir Autorizar Precio
3. Verificar que P3 muestre el nuevo valor

### Test 4: Verificar Todos los Niveles
1. Generar tabla con todos los precios P1-P27
2. Verificar que cada precio sea correcto
3. Confirmar opción "Otro" al final

---

## Fecha de Implementación
3 de enero de 2026

## Estado
✅ Implementado y funcional

## Relación con Otras Historias
- **Depende de:** 
  - Historia de Descuentos Editables por Nivel
  - Historia de Configuración de Calibres
- **Integra con:** Sistema de Autorización de Precios
- **Impacta en:** Flujo completo de Recepción de Granos
