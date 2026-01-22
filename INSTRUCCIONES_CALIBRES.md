# 📏 CALIBRES CORRECTOS PARA GARBANZO

## ⚠️ IMPORTANTE: Ejecuta este script en Supabase

Los calibres de garbanzo se miden en **GRANOS POR ONZA (g/oz)** con rangos específicos.

---

## 🔄 SCRIPT DE CORRECCIÓN

Ejecuta esto en el **SQL Editor de Supabase**:

```sql
-- =====================================================
-- CORRECCIÓN: CALIBRES GARBANZO (GRANOS POR ONZA)
-- =====================================================

-- 1. Eliminar calibres incorrectos
DELETE FROM calibres_catalogo;

-- 2. Insertar calibres CORRECTOS para garbanzo
INSERT INTO calibres_catalogo (calibre, activo) VALUES
('44.01-46.00', true),
('46.01-48.00', true),
('48.01-50.00', true),
('50.01-52.00', true),
('52.01-54.00', true);

-- 3. Verificar que se insertaron correctamente
SELECT 
    id,
    calibre,
    activo,
    '✅ Correcto' AS estado
FROM calibres_catalogo 
ORDER BY calibre;
```

---

## 📊 CALIBRES ESPERADOS (RESULTADO)

| ID | Calibre        | Activo | Descripción       |
|----|----------------|--------|-------------------|
| 1  | 44.01-46.00    | ✅ true | Extra Grande      |
| 2  | 46.01-48.00    | ✅ true | Grande            |
| 3  | 48.01-50.00    | ✅ true | Mediano-Grande    |
| 4  | 50.01-52.00    | ✅ true | Mediano           |
| 5  | 52.01-54.00    | ✅ true | Chico             |

---

## 🔗 ALINEACIÓN CON LA APLICACIÓN

### Tabla de Descuentos por Calibre (Reglas de Precio)

| Código | Calibre        | Descuento (kg/ton) |
|--------|----------------|--------------------|
| DC1    | 44.01-46.00    | 0                  |
| DC2    | 46.01-48.00    | 500                |
| DC3    | 48.01-50.00    | 2,000              |
| DC4    | 50.01-52.00    | 3,000              |
| DC5    | 52.01-54.00    | 3,500              |

---

## ✅ VERIFICACIÓN

Después de ejecutar el script:

1. **Ve a:** Configuración → **Análisis de Alineación**
2. **Click:** Botón "Analizar"
3. **Verifica:** Sección "📏 Calibres" debe mostrar:
   - ✅ Estructura correcta
   - ✅ 5 registros encontrados
   - ✅ Datos de ejemplo con los rangos correctos

4. **Verifica también en:** Configuración → **Parámetros Generales** → Calibres
   - Deberías ver los 5 calibres con formato `XX.XX-XX.XX`

---

## 🎯 NOTA TÉCNICA

**Formato anterior (INCORRECTO):**
- 12mm, 11mm, 10mm, 9mm, 8mm, 7mm ❌

**Formato correcto (GRANOS POR ONZA):**
- 44.01-46.00, 46.01-48.00, 48.01-50.00, 50.01-52.00, 52.01-54.00 ✅

Los calibres representan cuántos granos de garbanzo entran en una onza (peso).
A menor número = granos más grandes = mejor calidad = menos descuento.

---

## 🚀 DESPUÉS DE EJECUTAR

Los calibres estarán sincronizados en:
- ✅ Base de datos Supabase
- ✅ Catálogos Maestros
- ✅ Reglas de Precio
- ✅ Pantallas de Análisis
- ✅ Boletas y Preliquidaciones
