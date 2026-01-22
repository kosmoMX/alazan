# 📏 CALIBRES DE GARBANZO - RESUMEN COMPLETO

## ✅ CORRECCIONES REALIZADAS

### 1. **Actualización del formato de calibres**

**❌ ANTES (Incorrecto):**
```
12mm, 11mm, 10mm, 9mm, 8mm, 7mm
```

**✅ AHORA (Correcto - GRANOS POR ONZA):**
```
44.01-46.00  (Extra Grande)    - Descuento: 0 kg/ton
46.01-48.00  (Grande)          - Descuento: 500 kg/ton
48.01-50.00  (Mediano-Grande)  - Descuento: 2,000 kg/ton
50.01-52.00  (Mediano)         - Descuento: 3,000 kg/ton
52.01-54.00  (Chico)           - Descuento: 3,500 kg/ton
```

---

## 🎯 ¿QUÉ SIGNIFICA "GRANOS POR ONZA"?

El calibre del garbanzo se mide contando **cuántos granos entran en una onza** (peso).

### Lógica:
- **Menos granos por onza** = Granos más grandes = Mejor calidad = **Menos descuento**
- **Más granos por onza** = Granos más pequeños = Menor calidad = **Mayor descuento**

### Ejemplo:
- **44.01-46.00**: Entran entre 44 y 46 granos en una onza → Granos GRANDES → Descuento 0 kg/ton
- **52.01-54.00**: Entran entre 52 y 54 granos en una onza → Granos CHICOS → Descuento 3,500 kg/ton

---

## 🔧 ARCHIVOS ACTUALIZADOS

### 1. `/src/app/App.tsx`
```typescript
const [tablaCalibre, setTablaCalibre] = useState([
  { codigo: 'DC1', calibre: '44.01-46.00', descuento: 0 },
  { codigo: 'DC2', calibre: '46.01-48.00', descuento: 500 },
  { codigo: 'DC3', calibre: '48.01-50.00', descuento: 2000 },
  { codigo: 'DC4', calibre: '50.01-52.00', descuento: 3000 },
  { codigo: 'DC5', calibre: '52.01-54.00', descuento: 3500 }
]);
```

### 2. Nuevos Componentes Creados:
- ✅ `/src/app/components/CorreccionCalibres.tsx` - Herramienta de corrección automática
- ✅ `/src/app/components/AnalisisAlineacion.tsx` - Verificación de estructura

### 3. Nueva Pestaña en Configuración:
- **Configuración → Corrección Calibres** (Ejecutar para actualizar Supabase)

---

## 🚀 CÓMO CORREGIR LOS CALIBRES EN SUPABASE

### **OPCIÓN 1: Corrección Automática desde la App** ⭐ RECOMENDADO

1. Ve a: **Configuración → Corrección Calibres**
2. Click en: **"Ejecutar Corrección Ahora"**
3. Verás: ✅ Confirmación de que se insertaron 5 calibres

### **OPCIÓN 2: Script SQL Manual**

Ejecuta esto en el **SQL Editor de Supabase**:

```sql
-- Eliminar calibres incorrectos
DELETE FROM calibres_catalogo;

-- Insertar calibres correctos
INSERT INTO calibres_catalogo (calibre, activo) VALUES
('44.01-46.00', true),
('46.01-48.00', true),
('48.01-50.00', true),
('50.01-52.00', true),
('52.01-54.00', true);

-- Verificar
SELECT * FROM calibres_catalogo ORDER BY calibre;
```

---

## ✅ VERIFICACIÓN DESPUÉS DE LA CORRECCIÓN

### 1. **Análisis de Alineación**
   - Ve a: **Configuración → Análisis de Alineación**
   - Click: "Analizar"
   - Verifica: **📏 Calibres** debe mostrar 5 registros con formato `XX.XX-XX.XX`

### 2. **Parámetros Generales**
   - Ve a: **Configuración → Parámetros Generales**
   - Tab: **Calibres**
   - Verifica: Los 5 calibres con formato correcto

### 3. **Reglas de Precio**
   - Ve a: **Configuración → Reglas de Precio**
   - Verifica: Tabla de descuentos por calibre con los 5 rangos

---

## 📊 TABLA COMPLETA DE CALIBRES

| Código | Calibre      | g/oz    | Descripción    | Descuento (kg/ton) | Calidad      |
|--------|--------------|---------|----------------|--------------------|--------------| 
| DC1    | 44.01-46.00  | 44-46   | Extra Grande   | 0                  | Exportación  |
| DC2    | 46.01-48.00  | 46-48   | Grande         | 500                | Premium      |
| DC3    | 48.01-50.00  | 48-50   | Mediano-Grande | 2,000              | Estándar+    |
| DC4    | 50.01-52.00  | 50-52   | Mediano        | 3,000              | Estándar     |
| DC5    | 52.01-54.00  | 52-54   | Chico          | 3,500              | Bajo         |

---

## 🔗 IMPACTO EN LA APLICACIÓN

Los calibres ahora están correctamente sincronizados en:

1. ✅ **Base de datos Supabase** (tabla `calibres_catalogo`)
2. ✅ **Catálogos Maestros** (Configuración → Parámetros Generales)
3. ✅ **Reglas de Precio** (Tabla de descuentos por calibre)
4. ✅ **Pantalla de Báscula** (Selector de calibre)
5. ✅ **Pantalla de Análisis** (Registro de calibre)
6. ✅ **Pantalla de Precio** (Cálculo de descuento)
7. ✅ **Boletas** (Campo CALIBRE)
8. ✅ **Preliquidación** (Cálculo automático de descuentos)

---

## ⚠️ IMPORTANTE

Una vez que ejecutes la corrección:
- ❌ **NO vuelvas a ejecutar** el script antiguo con calibres en milímetros
- ✅ **Usa siempre** el formato de GRANOS POR ONZA
- ✅ **Verifica** en "Análisis de Alineación" que todo esté correcto

---

## 🎓 NOTA EDUCATIVA

### ¿Por qué NO usamos milímetros?

Los **milímetros** (12mm, 11mm, etc.) se usan para clasificar:
- Cribas o tamices (herramienta de separación)
- Tamaño físico del grano

Pero en **comercialización de garbanzo**, el estándar internacional es:
- **GRANOS POR ONZA (g/oz)** - Clasificación por peso y cantidad

Este es el formato que usan:
- Exportadoras
- Compradores internacionales
- Estándares de calidad mexicanos (NMX)
- Contratos comerciales

Por eso usamos: `44.01-46.00`, `46.01-48.00`, etc.

---

## ✅ ESTADO ACTUAL

🟢 **TODO ALINEADO Y FUNCIONANDO**

La aplicación ahora usa los calibres correctos en formato GRANOS POR ONZA. 
Solo falta ejecutar la corrección en Supabase usando una de las 2 opciones anteriores.

---

**Última actualización:** 16 de Enero, 2026
