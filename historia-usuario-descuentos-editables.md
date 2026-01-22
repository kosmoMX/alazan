# Historia de Usuario: Descuentos Editables por Nivel de Precio

## Historia de Usuario

**Como** administrador del sistema de recepción de granos  
**Quiero** editar los descuentos por nivel directamente en la tabla de parámetros de exportación  
**Para que** pueda ajustar los precios de forma dinámica según las condiciones del mercado sin modificar el código

---

## Contexto

El sistema de gestión de granos Alazán requiere flexibilidad en la configuración de precios. Anteriormente, los descuentos por nivel (P1-P27) estaban hardcodeados en el sistema. Esta funcionalidad permite a los usuarios con permisos administrativos modificar estos descuentos directamente desde la interfaz.

---

## Criterios de Aceptación

### ✅ Funcionalidad Principal

1. **Columna Editable**
   - Se debe mostrar una columna "Descuento por Nivel" entre "% Exportación" y "Precio Base ($/Ton)"
   - Cada fila debe tener un campo de entrada editable
   - El campo debe mostrar el descuento actual formateado con 2 decimales

2. **Actualización Dinámica**
   - Al modificar cualquier descuento, los precios base deben recalcularse automáticamente
   - No se requiere botón "Guardar" - los cambios se aplican en tiempo real
   - Los 27 niveles (P1-P27) deben actualizarse instantáneamente

3. **Validación de Datos**
   - Solo se aceptan valores numéricos positivos
   - Valores no válidos no deben actualizar el estado
   - El formato debe permitir separadores de miles (comas)

4. **Fórmula de Cálculo**
   ```
   Precio Final = (Precio BASE USD × Tipo de Cambio FIX) - Descuento por Nivel - Descuento por Calibre
   ```

### ✅ Estructura de Datos

**Estado de la Tabla (useState):**
```typescript
const [tablaExportacion, setTablaExportacion] = useState([
  { nivel: 'P1', porcentaje: 80, descuento: 0, precioTope: 'SÍ', vigente: 'SÍ' },
  { nivel: 'P2', porcentaje: 79, descuento: 200, precioTope: 'NO', vigente: 'SÍ' },
  { nivel: 'P3', porcentaje: 78, descuento: 400, precioTope: 'NO', vigente: 'SÍ' },
  // ... hasta P27
]);
```

### ✅ Descuentos por Nivel (Valores Iniciales)

| Nivel | Descuento | Nivel | Descuento | Nivel | Descuento |
|-------|-----------|-------|-----------|-------|-----------|
| P1    | $0        | P10   | $2,300    | P19   | $3,650    |
| P2    | $200      | P11   | $2,450    | P20   | $3,800    |
| P3    | $400      | P12   | $2,600    | P21   | $3,950    |
| P4    | $600      | P13   | $2,750    | P22   | $5,500    |
| P5    | $800      | P14   | $2,900    | P23   | $5,500    |
| P6    | $1,000    | P15   | $3,050    | P24   | $5,500    |
| P7    | $1,700    | P16   | $3,200    | P25   | $5,500    |
| P8    | $1,900    | P17   | $3,350    | P26   | $5,500    |
| P9    | $2,100    | P18   | $3,500    | P27   | $5,500    |

---

## Componentes Técnicos

### 1. Función de Actualización
```typescript
const actualizarDescuentoNivel = (index: number, nuevoDescuento: string) => {
  const descuentoNumerico = parseFloat(nuevoDescuento.replace(/,/g, ''));
  if (!isNaN(descuentoNumerico) && descuentoNumerico >= 0) {
    setTablaExportacion(prev => {
      const nuevaTabla = [...prev];
      nuevaTabla[index] = { ...nuevaTabla[index], descuento: descuentoNumerico };
      return nuevaTabla;
    });
  }
};
```

### 2. Campo de Entrada Editable
```tsx
<input
  type="text"
  value={fila.descuento.toLocaleString('en-US', { minimumFractionDigits: 2 })}
  onChange={(e) => actualizarDescuentoNivel(index, e.target.value)}
  className="w-full border border-gray-300 rounded px-2 py-1 text-right"
/>
```

### 3. Cálculo Dinámico de Precios
```typescript
const precioBase = getPrecioBaseNumerico(); // USD × TC
const descuentoCalibre = parseFloat(obtenerDescuentoPorCalibre(calibreSeleccionado).replace(/,/g, '')) || 0;
const precioMostrar = precioBase - fila.descuento - descuentoCalibre;
```

---

## Estructura Visual de la Tabla

```
┌────────┬──────────────┬────────────────────┬───────────────────┬─────────────┬─────────┐
│ Nivel  │ % Exportación│ Descuento por Nivel│ Precio Base ($/Ton)│ Precio Tope │ Vigente │
├────────┼──────────────┼────────────────────┼───────────────────┼─────────────┼─────────┤
│ P1     │      80      │    [0.00]         │   $43,050.00      │     SÍ      │   SÍ    │
│ P2     │      79      │    [200.00]       │   $42,850.00      │     NO      │   SÍ    │
│ P3     │      78      │    [400.00]       │   $42,650.00      │     NO      │   SÍ    │
│ ...    │     ...      │    [...]          │      ...          │    ...      │  ...    │
└────────┴──────────────┴────────────────────┴───────────────────┴─────────────┴─────────┘

[Campo editable] = Input de texto alineado a la derecha
```

---

## Ejemplo de Uso

### Escenario 1: Cambiar el descuento de P2
**Acción:**
1. Usuario navega a Configuración → Recepción → Reglas de Precio
2. Localiza la fila P2 (% Exportación: 79)
3. Modifica el campo "Descuento por Nivel" de $200.00 a $300.00

**Resultado:**
- Precio anterior: $43,050 - $200 = **$42,850.00**
- Precio nuevo: $43,050 - $300 = **$42,750.00**
- El cambio se refleja instantáneamente en "Precio Base ($/Ton)"

### Escenario 2: Modificar con calibre activo
**Condiciones iniciales:**
- Precio BASE USD: $2,100.00
- Tipo de Cambio FIX: 20.50
- Calibre seleccionado: 46-48 (descuento: $500)
- Descuento P1: $0

**Acción:**
1. Usuario cambia descuento de P1 de $0 a $100

**Resultado:**
- Cálculo: ($2,100 × 20.50) - $100 - $500 = **$42,450.00**
- El descuento por calibre se mantiene aplicado
- El descuento por nivel se suma al descuento por calibre

---

## Interacción con Otros Componentes

### 1. Descuento por Calibre
- **Se aplica a TODOS los niveles** (P1-P27)
- Se suma al descuento por nivel
- Valores por calibre:
  - 44-46: $0.00
  - 46-48: $500.00
  - 48-50: $2,000.00
  - 50-52: $3,000.00
  - 52-54: $3,500.00

### 2. Precio Base USD y Tipo de Cambio
- Modificar USD o TC recalcula todos los precios
- La fórmula base es: `USD × TC`
- Este resultado se usa como base para restar descuentos

### 3. Nivel P1 (Precio Tope)
- P1 tiene descuento de $0 (puede modificarse)
- Es el único nivel marcado como "Precio Tope: SÍ"
- Se resalta con fondo azul claro (`bg-blue-50`)

---

## Beneficios de la Funcionalidad

1. **Flexibilidad Operativa**: Ajuste rápido a cambios del mercado
2. **Sin Código**: No requiere desarrollador para cambiar descuentos
3. **Tiempo Real**: Visualización inmediata del impacto en precios
4. **Trazabilidad**: Todos los niveles visibles simultáneamente
5. **Validación Automática**: Previene errores de entrada de datos

---

## Notas Técnicas

- **Persistencia**: Los cambios se mantienen durante la sesión (useState)
- **Formato**: Los valores se formatean con 2 decimales y separadores de miles
- **Performance**: Recálculo optimizado sin re-renderizados innecesarios
- **UX**: Scroll vertical habilitado para visualizar los 27 niveles (max-height: 500px)

---

## Ubicación en el Sistema

**Ruta de navegación:**
```
Login → Configuración del Sistema → Pestaña "Recepción" → Sección "Reglas de Precio"
```

**Componente:** `/src/app/App.tsx`  
**Estado:** `tablaExportacion` (líneas 46-72)  
**Función:** `actualizarDescuentoNivel` (líneas 320-328)  
**Render:** Tabla PARAMETRO_EXPORTACION (líneas 1897-1935)

---

## Fecha de Implementación
29 de diciembre de 2025

## Estado
✅ Implementado y funcional
