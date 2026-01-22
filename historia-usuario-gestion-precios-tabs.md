# Historia de Usuario: Gestión de Precios con Tabs (Autorizar/Renegociar)

## Historia de Usuario

**Como** usuario encargado de gestionar precios en el sistema  
**Quiero** tener una sola pantalla con tabs para autorizar y renegociar precios  
**Para que** pueda manejar ambos procesos de forma centralizada y eficiente

---

## Contexto

La pantalla "Precio" del submenú "Recepción de Granos" ahora centraliza dos funcionalidades importantes:
1. **Autorizar Precio**: Para boletas que requieren primera autorización
2. **Renegociar Precio**: Para boletas que requieren ajuste o renegociación de precio

Esta mejora unifica la gestión de precios en una sola interfaz con navegación por tabs, eliminando la necesidad de tener pantallas separadas y facilitando el flujo de trabajo.

---

## Criterios de Aceptación

### ✅ Navegación por Tabs

1. **Dos Tabs Principales**
   - Tab "Autorizar Precio": Muestra boletas pendientes de autorización
   - Tab "Renegociar Precio": Muestra boletas pendientes de renegociación

2. **Indicador Visual del Tab Activo**
   - Tab activo: Borde inferior naranja, texto naranja, fuente en negrita
   - Tab inactivo: Texto gris, hover para cambiar color
   - Borde inferior de separación en toda la sección

3. **Título Unificado**
   - Encabezado principal: "GESTIÓN DE PRECIOS"
   - Aplica para ambos tabs

### ✅ Filtrado de Boletas

1. **Tab "Autorizar Precio"**
   - Muestra solo boletas con estatus: `"Pendiente por Autorizar"`
   - Todas las boletas son clickeables
   - Al hacer click, abre el detalle para autorizar

2. **Tab "Renegociar Precio"**
   - Muestra solo boletas con estatus: `"Pendiente por Negociar"`
   - Todas las boletas son clickeables
   - Al hacer click, abre el detalle para renegociar

3. **Actualización Dinámica**
   - Al cambiar de tab, la tabla se actualiza automáticamente
   - Los filtros (fecha, búsqueda) se mantienen aplicados
   - El contador de registros refleja solo los visibles

### ✅ Tabla de Boletas

**Columnas Comunes (Ambos Tabs):**
| Columna | Descripción |
|---------|-------------|
| No. Boleta | Número de identificación |
| Fecha | Fecha de registro |
| Comprador | Nombre del comprador |
| Tons. Aprox. | Toneladas aproximadas |
| Descuento | Porcentaje de descuento |
| Precio Sugerido | Precio sugerido por el sistema |
| Estatus | Estado actual de la boleta |

**Diferencias:**
- **Autorizar**: Estatus = "Pendiente por Autorizar"
- **Renegociar**: Estatus = "Pendiente por Negociar"

### ✅ Funcionalidad de Filtros

1. **Filtros Comunes**
   - Fecha Inicio
   - Fecha Fin
   - Buscar (campo de texto)
   - Botón de búsqueda (lupa)
   - Botón de filtro
   - Botón de exportar a Excel

2. **Aplicación de Filtros**
   - Los filtros se aplican a las boletas ya filtradas por tab
   - Al cambiar de tab, los filtros permanecen activos

---

## Estructura Técnica

### Estado del Tab

```typescript
const [precioTab, setPrecioTab] = useState<'autorizar' | 'renegociar'>('autorizar');
```

**Valores posibles:**
- `'autorizar'`: Muestra boletas pendientes de autorización
- `'renegociar'`: Muestra boletas pendientes de renegociación

### Componente de Tabs

```tsx
<div className="px-6 mb-4">
  <div className="flex gap-2 border-b border-gray-300">
    <button
      onClick={() => setPrecioTab('autorizar')}
      className={`px-6 py-3 transition-colors ${
        precioTab === 'autorizar'
          ? 'border-b-2 border-orange-500 text-orange-500 font-semibold'
          : 'text-gray-600 hover:text-gray-800'
      }`}
    >
      Autorizar Precio
    </button>
    <button
      onClick={() => setPrecioTab('renegociar')}
      className={`px-6 py-3 transition-colors ${
        precioTab === 'renegociar'
          ? 'border-b-2 border-orange-500 text-orange-500 font-semibold'
          : 'text-gray-600 hover:text-gray-800'
      }`}
    >
      Renegociar Precio
    </button>
  </div>
</div>
```

### Filtrado de Boletas

```typescript
{boletasPrecios
  .filter(boleta => 
    precioTab === 'autorizar' 
      ? boleta.estatus === 'Pendiente por Autorizar'
      : boleta.estatus === 'Pendiente por Negociar'
  )
  .map((boleta, index) => (
    // Renderizar fila
  ))
}
```

---

## Datos de Ejemplo

### Boletas para Autorización

```typescript
{ 
  noBoleta: '4165', 
  fecha: '29/08/25', 
  comprador: 'Abelardo', 
  tonsAprox: 3, 
  descuento: 25, 
  precioSugerido: 18.85,
  precioSugeridoCodigo: 'P2',
  estatus: 'Pendiente por Autorizar',
  // ... más campos
}
```

### Boletas para Renegociación

```typescript
{ 
  noBoleta: '4160', 
  fecha: '25/08/25', 
  comprador: 'Roberto Sánchez', 
  tonsAprox: 12, 
  descuento: 22, 
  precioSugerido: 18.25,
  precioSugeridoCodigo: 'P6',
  estatus: 'Pendiente por Negociar',
  productor: 'María González',
  telefono: '6679876543',
  origen: 'Culiacán',
  // ... más campos
}
```

---

## Flujo de Usuario

### Escenario 1: Autorizar un Precio

```
1. Usuario accede a "Recepción de Granos" > "Precio"
2. Por defecto, se muestra el tab "Autorizar Precio"
3. Ve lista de boletas con estatus "Pendiente por Autorizar"
4. Hace click en una boleta
5. Se abre pantalla de detalle con:
   - Panel BOLETA (datos del registro)
   - Panel PRECIO (precios dinámicos P1-P27)
   - Campo de justificación (si aplica)
   - Botones Autorizar/Rechazar
6. Selecciona precio y autoriza
7. Regresa a la tabla (ahora sin esa boleta)
```

### Escenario 2: Renegociar un Precio

```
1. Usuario accede a "Recepción de Granos" > "Precio"
2. Hace click en tab "Renegociar Precio"
3. Ve lista de boletas con estatus "Pendiente por Negociar"
4. Hace click en una boleta
5. Se abre pantalla de detalle (misma estructura que autorizar)
6. Puede:
   - Seleccionar un nuevo precio de la lista P1-P27
   - Ingresar justificación (obligatoria)
   - Autorizar o Rechazar
7. Al autorizar, la boleta cambia de estatus
8. Regresa a la tabla actualizada
```

### Escenario 3: Alternar entre Tabs

```
1. Usuario está en tab "Autorizar Precio"
2. Ve 2 boletas pendientes de autorización
3. Hace click en tab "Renegociar Precio"
4. Tabla se actualiza automáticamente
5. Ve 3 boletas pendientes de renegociación
6. Los filtros de fecha/búsqueda se mantienen activos
7. Puede volver a "Autorizar Precio" en cualquier momento
```

---

## Estilos y Diseño

### Tab Activo
```css
border-b-2 border-orange-500
text-orange-500
font-semibold
```

### Tab Inactivo
```css
text-gray-600
hover:text-gray-800
```

### Contenedor de Tabs
```css
flex gap-2 
border-b border-gray-300
```

### Transiciones
- `transition-colors` en ambos tabs
- Cambio suave al hacer hover
- Feedback visual inmediato al hacer click

---

## Ventajas de la Implementación

### 1. **Centralización**
- ✅ Una sola pantalla para gestionar todos los precios
- ✅ No hay que navegar entre múltiples pantallas
- ✅ Contexto unificado para autorización y renegociación

### 2. **Claridad**
- ✅ Tabs claramente etiquetados
- ✅ Indicador visual del modo activo
- ✅ Filtrado automático según el tab

### 3. **Eficiencia**
- ✅ Cambio rápido entre ambas funcionalidades
- ✅ Mantiene filtros aplicados
- ✅ Menos clicks para completar tareas

### 4. **Consistencia**
- ✅ Misma interfaz de detalle para ambos casos
- ✅ Precios dinámicos en ambos tabs
- ✅ Flujo de trabajo coherente

---

## Integración con Precios Dinámicos

Ambos tabs (Autorizar y Renegociar) utilizan el mismo sistema de **precios dinámicos** implementado previamente:

### Cálculo Unificado

```typescript
const preciosDisponibles = calcularPreciosDisponibles(
  selectedBoleta?.calibre || calibreSeleccionado
);
```

**Fórmula:**
```
Precio por Kilo = ((USD × TC) - Descuento Nivel - Descuento Calibre) / 1000
```

### Beneficios

1. **Autorizar Precio**: Los precios sugeridos son siempre actuales
2. **Renegociar Precio**: Las opciones de renegociación reflejan la configuración vigente
3. **Ambos Tabs**: Precios personalizados por calibre de cada boleta

---

## Diferencias entre Autorizar y Renegociar

| Aspecto | Autorizar Precio | Renegociar Precio |
|---------|------------------|-------------------|
| **Estatus de Boletas** | Pendiente por Autorizar | Pendiente por Negociar |
| **Contexto** | Primera autorización | Ajuste/Renegociación |
| **Justificación** | Solo si precio > sugerido | Siempre obligatoria |
| **Precio Sugerido** | Resaltado en naranja | Resaltado en naranja |
| **Historial** | No se muestra | Puede mostrar intentos previos |

---

## Casos de Uso Especiales

### Caso 1: Boleta Rechazada en Autorización

**Flujo:**
1. Boleta está en tab "Autorizar Precio"
2. Usuario la rechaza
3. Sistema puede cambiar estatus a "Pendiente por Negociar"
4. Boleta aparece ahora en tab "Renegociar Precio"
5. Productor/Comprador pueden proponer nuevo precio

### Caso 2: Múltiples Intentos de Renegociación

**Flujo:**
1. Boleta en tab "Renegociar Precio"
2. Se autoriza con precio P5
3. Productor no acepta
4. Boleta regresa a "Pendiente por Negociar"
5. Se muestra historial de intentos previos
6. Se puede renegociar nuevamente

### Caso 3: Filtros Aplicados al Cambiar Tab

**Flujo:**
1. Usuario aplica filtro de fecha en "Autorizar Precio"
2. Ve boletas del 01/08 al 15/08
3. Cambia a tab "Renegociar Precio"
4. Filtro de fecha se mantiene activo
5. Ve solo boletas de renegociación en ese rango

---

## Ubicación en el Código

**Estado del Tab:**
- Línea 26: `const [precioTab, setPrecioTab] = useState<'autorizar' | 'renegociar'>('autorizar');`

**Componente de Tabs:**
- Líneas 2865-2883: Tabs de Autorizar/Renegociar

**Filtrado de Boletas:**
- Líneas 2948-2953: Filtro según tab seleccionado

**Datos de Ejemplo:**
- Líneas 202-319: Array `boletasPrecios` con ambos tipos de estatus

---

## Validaciones

### Al Seleccionar Boleta
```typescript
onClick={() => {
  setSelectedBoleta(boleta);
  setShowPrecioDetalle(true);
  setSelectedPrecio(boleta.precioSugeridoCodigo);
  setJustificacion('');
}}
```

### Filtro por Estatus
```typescript
.filter(boleta => 
  precioTab === 'autorizar' 
    ? boleta.estatus === 'Pendiente por Autorizar'
    : boleta.estatus === 'Pendiente por Negociar'
)
```

---

## Pruebas Sugeridas

### Test 1: Navegación entre Tabs
1. Abrir pantalla "Precio"
2. Verificar tab "Autorizar Precio" activo por defecto
3. Click en tab "Renegociar Precio"
4. Verificar cambio visual del tab
5. Verificar actualización de tabla

### Test 2: Filtrado Correcto
1. Contar boletas en tab "Autorizar Precio"
2. Cambiar a tab "Renegociar Precio"
3. Verificar que boletas son diferentes
4. Confirmar estatus correcto en cada tab

### Test 3: Detalle de Boleta
1. Seleccionar boleta en tab "Autorizar Precio"
2. Verificar panel PRECIO muestra precios dinámicos
3. Regresar y cambiar a tab "Renegociar Precio"
4. Seleccionar boleta
5. Verificar misma estructura de detalle

### Test 4: Filtros Persistentes
1. Aplicar filtro de fecha
2. Cambiar de tab
3. Verificar filtro aún activo
4. Verificar resultados filtrados correctamente

---

## Impacto en Pantallas

### Pantalla: Precio (Lista)
**Cambios:**
- ✅ Título cambiado a "GESTIÓN DE PRECIOS"
- ✅ Tabs agregados: Autorizar / Renegociar
- ✅ Tabla filtra según tab activo
- ✅ Todas las boletas visibles son clickeables

### Pantalla: Precio (Detalle)
**Cambios:**
- ✅ Sin cambios estructurales
- ✅ Funciona igual para ambos tabs
- ✅ Panel PRECIO usa precios dinámicos
- ✅ Justificación según contexto

---

## Fecha de Implementación
3 de enero de 2026

## Estado
✅ Implementado y funcional

## Relación con Otras Historias
- **Depende de:** 
  - Historia de Precios Dinámicos en Autorización
  - Historia de Descuentos Editables
  - Historia de Configuración de Calibres
- **Extiende:** Sistema de Autorización de Precios
- **Integra con:** Flujo completo de Recepción de Granos

---

## Siguiente Paso Sugerido

**Sincronización con Panel PRECIO en Detalle**
- Asegurar que el panel PRECIO en el detalle muestre encabezados "Nivel" y "Precio Base ($/Kg)" tanto para Autorizar como para Renegociar
- Ambos tabs usan la misma tabla de precios dinámicos
- Los cálculos consideran el calibre específico de cada boleta
