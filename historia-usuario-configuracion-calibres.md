# Historia de Usuario: Configuración de Descuentos por Calibre

## Historia de Usuario

**Como** administrador del sistema de recepción de granos  
**Quiero** configurar los descuentos por calibre en una tabla independiente  
**Para que** pueda ajustar estos valores de forma centralizada sin afectar la visualización de los parámetros de exportación

---

## Contexto

Anteriormente, los descuentos por calibre estaban integrados en la sección de "Configuración de Precio Base" como campos de solo lectura. Esta nueva funcionalidad separa los descuentos por calibre en una tabla editable independiente, permitiendo una gestión más flexible y clara de estos valores que impactan a todos los niveles de precio (P1-P27).

---

## Criterios de Aceptación

### ✅ Tabla Independiente de Descuentos por Calibre

1. **Ubicación**
   - Se muestra después de la "Configuración de Precio Base"
   - Se ubica antes de la tabla "PARAMETRO_EXPORTACION"
   - Tiene su propio título: "Descuentos por Calibre (Garbanzo)"

2. **Estructura de la Tabla**
   - **Columna 1:** Calibre (44-46, 46-48, 48-50, 50-52, 52-54)
   - **Columna 2:** Descuento ($/Ton) - Campo editable con formato
   - **Encabezado:** Fondo morado (`bg-purple-700`) para diferenciarse

3. **Funcionalidad de Edición**
   - Cada descuento es editable mediante input de texto
   - Formato automático con 2 decimales y separadores de miles
   - Validación: solo valores numéricos positivos
   - Actualización inmediata en la tabla de exportación

### ✅ Selector de Calibre en Tabla de Exportación

1. **Visualización**
   - Dropdown con todos los calibres disponibles
   - Ubicado en la esquina superior derecha de la tabla PARAMETRO_EXPORTACION
   - Label: "Calibre aplicado:"
   - Valor por defecto: 44-46

2. **Comportamiento**
   - Al cambiar el calibre, todos los precios de P1-P27 se recalculan automáticamente
   - El descuento aplicado proviene de la tabla de configuración de calibres
   - Los precios reflejan: (USD × TC) - Descuento por Nivel - Descuento por Calibre

### ✅ Eliminación de Campos Redundantes

1. **Campos Eliminados de "Configuración de Precio Base":**
   - ❌ Campo "Calibre" (selector)
   - ❌ Campo "Descuento" (solo lectura)

2. **Razón:**
   - Evitar confusión con campos duplicados
   - Centralizar la configuración de calibres en un solo lugar
   - El calibre ahora se selecciona directamente en la tabla de exportación

---

## Estructura Visual

### Tabla de Descuentos por Calibre

```
┌────────────────────────────────────────────────────────┐
│  Descuentos por Calibre (Garbanzo)                    │
├──────────────┬─────────────────────────────────────────┤
│   Calibre    │   Descuento ($/Ton)                     │
├──────────────┼─────────────────────────────────────────┤
│   44-46      │   $ [0.00]           MXN               │
│   46-48      │   $ [500.00]         MXN               │
│   48-50      │   $ [2,000.00]       MXN               │
│   50-52      │   $ [3,000.00]       MXN               │
│   52-54      │   $ [3,500.00]       MXN               │
└──────────────┴─────────────────────────────────────────┘
```

### Selector en Tabla de Exportación

```
┌──────────────────────────────────────────────────────────────────┐
│  PARAMETRO_EXPORTACION — Garbanzo (PNA, Contado)                │
│                                  Calibre aplicado: [44-46 ▼]    │
├────────┬──────────────┬────────────────────┬──────────────────...
│ Nivel  │ % Exportación│ Descuento por Nivel│ Precio Base ($/...
├────────┼──────────────┼────────────────────┼──────────────────...
│ P1     │      80      │    [0.00]         │   $43,050.00     ...
│ P2     │      79      │    [200.00]       │   $42,850.00     ...
```

---

## Datos de Configuración

### Valores Iniciales de Descuentos por Calibre

| Calibre | Descuento ($/Ton) | Descripción |
|---------|-------------------|-------------|
| 44-46   | $0.00            | Sin descuento (calibre óptimo) |
| 46-48   | $500.00          | Descuento pequeño |
| 48-50   | $2,000.00        | Descuento medio |
| 50-52   | $3,000.00        | Descuento alto |
| 52-54   | $3,500.00        | Descuento máximo |

---

## Componentes Técnicos

### 1. Estado de la Tabla de Calibres

```typescript
const [tablaCalibre, setTablaCalibre] = useState([
  { calibre: '44-46', descuento: 0 },
  { calibre: '46-48', descuento: 500 },
  { calibre: '48-50', descuento: 2000 },
  { calibre: '50-52', descuento: 3000 },
  { calibre: '52-54', descuento: 3500 }
]);
```

### 2. Función de Actualización

```typescript
const actualizarDescuentoCalibre = (index: number, nuevoDescuento: string) => {
  const descuentoNumerico = parseFloat(nuevoDescuento.replace(/,/g, ''));
  if (!isNaN(descuentoNumerico) && descuentoNumerico >= 0) {
    setTablaCalibre(prev => {
      const nuevaTabla = [...prev];
      nuevaTabla[index] = { ...nuevaTabla[index], descuento: descuentoNumerico };
      return nuevaTabla;
    });
  }
};
```

### 3. Obtener Descuento por Calibre (Actualizada)

```typescript
const obtenerDescuentoPorCalibre = (calibre: string) => {
  const item = tablaCalibre.find(c => c.calibre === calibre);
  return item ? item.descuento.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '0.00';
};
```

### 4. Render de la Tabla de Calibres

```tsx
<div className="mb-8">
  <h4 className="text-lg mb-4 text-gray-700">Descuentos por Calibre (Garbanzo)</h4>
  
  <div className="border border-gray-300 rounded overflow-hidden">
    <table className="w-full">
      <thead className="bg-purple-700 text-white">
        <tr>
          <th className="px-6 py-3 text-left">Calibre</th>
          <th className="px-6 py-3 text-left">Descuento ($/Ton)</th>
        </tr>
      </thead>
      <tbody className="bg-white">
        {tablaCalibre.map((fila, index) => (
          <tr key={index} className="border-b border-gray-200">
            <td className="px-6 py-3 font-semibold text-purple-700">{fila.calibre}</td>
            <td className="px-6 py-3">
              <div className="flex items-center gap-2">
                <span className="text-gray-600">$</span>
                <input
                  type="text"
                  value={fila.descuento.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  onChange={(e) => actualizarDescuentoCalibre(index, e.target.value)}
                  className="flex-1 border border-gray-300 rounded px-2 py-1 text-right max-w-xs"
                />
                <span className="text-gray-600">MXN</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>
```

---

## Ejemplos de Uso

### Escenario 1: Modificar Descuento de Calibre 46-48

**Acción:**
1. Usuario navega a Configuración → Recepción → Reglas de Precio
2. Localiza la tabla "Descuentos por Calibre (Garbanzo)"
3. En la fila "46-48", cambia el descuento de $500.00 a $750.00

**Resultado:**
- El valor se actualiza inmediatamente en el estado
- Si el calibre 46-48 está seleccionado en la tabla de exportación:
  - Todos los precios P1-P27 se recalculan automáticamente
  - Nuevo cálculo: (USD × TC) - Descuento por Nivel - **$750.00**

### Escenario 2: Cambiar Calibre Aplicado en Tabla de Exportación

**Condiciones iniciales:**
- Precio BASE USD: $2,100.00
- Tipo de Cambio FIX: 20.50
- Calibre seleccionado: 44-46 (descuento: $0)
- Nivel P1 (descuento por nivel: $0)

**Acción:**
1. Usuario cambia el selector "Calibre aplicado" de 44-46 a 48-50
2. El descuento de calibre pasa de $0 a $2,000

**Resultado:**
- Precio anterior (P1): ($2,100 × 20.50) - $0 - $0 = **$43,050.00**
- Precio nuevo (P1): ($2,100 × 20.50) - $0 - $2,000 = **$41,050.00**
- Todos los niveles P2-P27 también se actualizan con el nuevo descuento

### Escenario 3: Configurar Nuevo Calibre con Descuento Personalizado

**Acción:**
1. Usuario decide ajustar el descuento para calibre 50-52
2. Cambia el valor de $3,000.00 a $3,250.00
3. Selecciona el calibre 50-52 en la tabla de exportación

**Resultado:**
- El descuento personalizado se aplica a todos los niveles
- Precios reflejan el nuevo descuento inmediatamente
- La configuración queda guardada en el estado de la sesión

---

## Flujo de Datos

```
┌─────────────────────────────────────────────────────────────┐
│  1. Usuario edita descuento en Tabla de Calibres           │
│     → actualizarDescuentoCalibre()                          │
│     → setTablaCalibre() actualiza estado                    │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  2. Usuario selecciona calibre en Tabla de Exportación     │
│     → setCalibreSeleccionado()                              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  3. Tabla de Exportación se re-renderiza                   │
│     → obtenerDescuentoPorCalibre(calibreSeleccionado)       │
│     → busca en tablaCalibre el descuento correspondiente    │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│  4. Se calculan precios para cada nivel P1-P27             │
│     precioFinal = precioBase - descuentoNivel - descCalibre │
└─────────────────────────────────────────────────────────────┘
```

---

## Beneficios de la Separación

1. **Claridad Visual**
   - Configuración de calibres separada de la visualización de precios
   - Diferenciación por colores (morado vs azul)

2. **Gestión Centralizada**
   - Todos los descuentos por calibre en un solo lugar
   - Más fácil de auditar y mantener

3. **Flexibilidad**
   - Cambiar descuentos sin afectar la estructura de precios
   - Selector independiente permite comparar precios entre calibres

4. **Experiencia de Usuario Mejorada**
   - Menos campos en la configuración principal
   - Navegación más intuitiva
   - Visualización clara del calibre aplicado en la tabla

5. **Mantenibilidad**
   - Código más modular y reutilizable
   - Estado separado facilita futuras extensiones
   - Fácil agregar nuevos calibres sin modificar múltiples componentes

---

## Diferencias con la Implementación Anterior

| Aspecto | Antes | Ahora |
|---------|-------|-------|
| **Ubicación de Calibre** | En configuración base (grid 2x3) | Selector en tabla exportación |
| **Edición de Descuentos** | No editable (solo lectura) | Totalmente editable en tabla |
| **Visualización** | Campo individual | Tabla completa con 5 calibres |
| **Estado** | Objeto `descuentos` hardcodeado | Array `tablaCalibre` editable |
| **Función obtener** | Map hardcodeado | Búsqueda en estado dinámico |
| **Color identificación** | Sin diferenciación | Morado (purple-700) |

---

## Ubicación en el Sistema

**Ruta de navegación:**
```
Login → Configuración del Sistema → Pestaña "Recepción" → Sección "Reglas de Precio"
```

**Componentes en código:**
- **Estado:** `tablaCalibre` (líneas 40-46)
- **Función actualizar:** `actualizarDescuentoCalibre` (líneas 327-336)
- **Función obtener:** `obtenerDescuentoPorCalibre` (líneas 82-85)
- **Render tabla calibres:** Líneas 1870-1902
- **Selector en exportación:** Líneas 1910-1921

---

## Notas Técnicas

- **Persistencia:** Los cambios se mantienen durante la sesión (useState)
- **Formato:** Valores con 2 decimales y separadores de miles (en-US)
- **Validación:** Solo números positivos, NaN bloqueado
- **Performance:** Re-cálculo optimizado solo cuando cambia calibre o tabla
- **Responsivo:** Input con max-width para evitar desbordamiento

---

## Fecha de Implementación
3 de enero de 2026

## Estado
✅ Implementado y funcional

## Relación con Otras Historias
- **Depende de:** Historia de Descuentos Editables por Nivel
- **Integra con:** Sistema de Reglas de Precio
- **Impacta en:** Todos los niveles P1-P27 de la tabla de exportación
