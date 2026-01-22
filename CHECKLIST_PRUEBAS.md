# ✅ Checklist de Pruebas - Sistema Alazán

**Fecha:** 16 de Enero, 2026  
**Versión:** 1.0.0  
**Objetivo:** Verificar todas las funcionalidades del sistema

---

## 📋 Índice de Pruebas

1. [Inicialización y Configuración](#1-inicialización-y-configuración)
2. [Recepción de Granos](#2-recepción-de-granos)
3. [Facturación](#3-facturación)
4. [Pagos](#4-pagos)
5. [Gestión de Usuarios](#5-gestión-de-usuarios)
6. [Integridad de Datos](#6-integridad-de-datos)

---

## 1. Inicialización y Configuración

### 1.1 Base de Datos
- [ ] **Script 1:** `/database/quick_init.sql` ejecutado correctamente
  - [ ] 18 tablas creadas
  - [ ] Catálogos con datos iniciales
  - [ ] Sin errores en consola SQL

- [ ] **Script 2:** `/database/EJECUTAR_PRIMERO.sql` ejecutado correctamente
  - [ ] RLS desactivado
  - [ ] Acceso sin errores de permisos

- [ ] **Script 3:** `/database/insert_superusuario.sql` ejecutado correctamente
  - [ ] 6 roles creados
  - [ ] Superusuario creado (admin@alazan.com)

### 1.2 Diagnóstico de Conexión
- [ ] Ir a **Configuración → Diagnóstico BD**
- [ ] Verificar estado de conexión: ✅ Conectado
- [ ] Todas las tablas muestran conteo de registros
- [ ] No hay errores en la consola del navegador (F12)

### 1.3 Catálogos Maestros
- [ ] **Granos:** 5 registros (Garbanzo Blanco, Frijol Pinto, etc.)
- [ ] **Calibres:** 9 registros (42-44, 44-46, etc.)
- [ ] **Bancos:** 11 registros (BBVA, Banamex, etc.)
- [ ] **Roles:** 6 registros (ADMIN, OPERADOR_BASCULA, etc.)
- [ ] **Usuarios:** 1 registro (Superusuario)

---

## 2. Recepción de Granos

### 2.1 Báscula - Registro de Entrada

#### Prueba: Crear Nuevo Registro de Báscula
- [ ] Ir a **Recepción de Granos → Báscula**
- [ ] Hacer clic en **"+ Nuevo Registro"**
- [ ] Verificar que se abre el formulario
- [ ] Verificar campos auto-generados:
  - [ ] **No. Ticket:** Generado automáticamente (ej. 1000, 1001, etc.)
  - [ ] **Fecha y Hora:** Fecha/hora actual

#### Prueba: Seleccionar Productor Existente
- [ ] Seleccionar productor del dropdown
- [ ] Verificar que se auto-completa:
  - [ ] **Celular:** Número de teléfono del productor
  - [ ] **T. Productor:** Tipo (Física/Moral)
  - [ ] **Atiende:** Si es persona moral

#### Prueba: Crear Nuevo Productor
- [ ] Hacer clic en **"+ Nuevo Productor"**
- [ ] Seleccionar **Persona Física:**
  - [ ] Ingresar nombre completo
  - [ ] Ingresar teléfono (10 dígitos)
  - [ ] Guardar
  - [ ] Verificar que se agrega a la lista
- [ ] Seleccionar **Persona Moral:**
  - [ ] Ingresar razón social
  - [ ] Ingresar nombre de quien atiende
  - [ ] Ingresar teléfono
  - [ ] Guardar
  - [ ] Verificar que se agrega a la lista

#### Prueba: Validación de Campos
- [ ] **Celular:** Solo acepta números
- [ ] **Celular:** Máximo 10 dígitos
- [ ] **Celular:** Muestra error si no son 10 dígitos exactos
- [ ] **Campos obligatorios:** No permite guardar sin completar

#### Prueba: Lectura de Báscula
- [ ] Verificar indicador de conexión de báscula
- [ ] Hacer clic en **"Leer Peso"**
- [ ] Verificar que se simula lectura de peso
- [ ] Activar **"Modo Manual"** si falla la conexión
- [ ] Capturar peso manualmente
- [ ] Intentar **"Reconectar Báscula"**

#### Prueba: Guardar Registro
- [ ] Completar formulario con datos de prueba
- [ ] Hacer clic en **"Guardar"**
- [ ] Verificar mensaje de éxito
- [ ] Verificar que el registro aparece en la tabla
- [ ] Verificar que el formulario se cierra

#### Prueba: Ver Detalles de Registro
- [ ] Hacer clic en **"👁️ Ver"** en un registro
- [ ] Verificar que se muestran todos los datos
- [ ] Cerrar modal con **"Cerrar"** o **ESC**

**Datos de Prueba Sugeridos:**
```
Productor: Juan Pérez
Origen: Mocorito
Chofer: Carlos López
Placas: ABC-123
Ton. Aprox: 25
HAS: 10
Peso Bruto: 25,450 kg
```

---

### 2.2 Análisis de Laboratorio

#### Prueba: Seleccionar Ticket para Análisis
- [ ] Ir a **Recepción de Granos → Análisis**
- [ ] Verificar que aparecen tickets de báscula pendientes
- [ ] Hacer clic en un ticket
- [ ] Verificar que se cargan datos:
  - [ ] **Ticket:** Número correcto
  - [ ] **Productor:** Nombre correcto

#### Prueba: Captura de Datos de Análisis
- [ ] Ingresar valores en todos los campos:
  - [ ] **Impurezas:** ej. 1.5
  - [ ] **R1:** ej. 0.8
  - [ ] **R2:** ej. 2.3
  - [ ] **Cafés/Lisos:** ej. 0.5
  - [ ] **Manchados:** ej. 0.3
  - [ ] **QUEB/MXC/MITD/CAM:** ej. 0.4
  - [ ] **Helados:** ej. 0.2
  - [ ] **Alimonados:** ej. 0.1
  - [ ] **Revolcados:** ej. 0.2
  - [ ] **Calibre:** Seleccionar (ej. 44-46)
  - [ ] **Humedad:** ej. 12.5

#### Prueba: Cálculos Automáticos
- [ ] Verificar que **Suma R2** se calcula automáticamente
  - [ ] Fórmula: R2 + Cafés + Manchados + QUEB + Helados + Alimonados + Revolcados
  - [ ] Ejemplo: 2.3 + 0.5 + 0.3 + 0.4 + 0.2 + 0.1 + 0.2 = 4.0

- [ ] Verificar que **Total de Daños** se calcula automáticamente
  - [ ] Fórmula: Impurezas + R1 + Suma R2
  - [ ] Ejemplo: 1.5 + 0.8 + 4.0 = 6.3

- [ ] Verificar que **Exportación** se calcula automáticamente
  - [ ] Fórmula: 100 - Total de Daños
  - [ ] Ejemplo: 100 - 6.3 = 93.7%

#### Prueba: Captura de Fotos
- [ ] Hacer clic en **"📷 Tomar Foto"**
- [ ] Verificar que se simula captura de foto
- [ ] Verificar que aparece miniatura de la foto
- [ ] Tomar al menos 2 fotos
- [ ] Intentar guardar sin fotos (debe mostrar error)

#### Prueba: Guardar Análisis
- [ ] Con todos los campos completos y al menos 1 foto
- [ ] Hacer clic en **"Guardar Análisis"**
- [ ] Verificar mensaje de éxito
- [ ] Verificar que se crea boleta preliminar automáticamente
- [ ] Verificar que el ticket se envía a pantalla de Precio

**Datos de Prueba Sugeridos:**
```
Impurezas: 1.5
R1: 0.8
R2: 2.3
Cafés/Lisos: 0.5
Manchados: 0.3
QUEB/MXC/MITD/CAM: 0.4
Helados: 0.2
Alimonados: 0.1
Revolcados: 0.2
Calibre: 44-46
Humedad: 12.5%
Fotos: 2 mínimo

Resultado esperado:
- Suma R2: 4.0
- Total Daños: 6.3
- Exportación: 93.7%
```

---

### 2.3 Generación de Boleta

#### Prueba: Ver Boleta Preliminar
- [ ] Ir a **Recepción de Granos → Boleta**
- [ ] Buscar el ticket recién analizado
- [ ] Verificar que tiene status **"PRELIMINAR"**
- [ ] Hacer clic en **"👁️ Ver"**
- [ ] Verificar todos los datos:
  - [ ] **Grid Superior:** 10 campos completos
  - [ ] **CALIBRE:** Valor correcto
  - [ ] **HUMEDAD:** Valor correcto
  - [ ] **DESCUENTO:** Marcado como "KG/TON"
  - [ ] **Tabla de Análisis:** Desplegable y completa
  - [ ] **Total de Daños:** Cálculo correcto
  - [ ] **Exportación:** Cálculo correcto

#### Prueba: Desplegar Tabla de Análisis
- [ ] En la boleta, hacer clic en **"Ver análisis completo ▼"**
- [ ] Verificar que se despliega la tabla
- [ ] Verificar que muestra:
  - [ ] **Impurezas**
  - [ ] **R1**
  - [ ] **R2** con 7 componentes anidados
  - [ ] **Suma R2** (calculada)
  - [ ] **Total de Daños** (calculado)
  - [ ] **Exportación** (calculada)

#### Prueba: Imprimir Boleta
- [ ] Hacer clic en **"🖨️ Imprimir"**
- [ ] Verificar que se abre vista de impresión
- [ ] Verificar formato profesional

#### Prueba: Descargar PDF
- [ ] Hacer clic en **"📥 Descargar PDF"**
- [ ] Verificar que se genera el PDF (simulado)

---

### 2.4 Autorización de Precio

#### Prueba: Pestaña AUTORIZAR - Precio Automático
- [ ] Ir a **Recepción de Granos → Precio**
- [ ] Verificar pestaña **"AUTORIZAR"**
- [ ] Buscar el ticket analizado
- [ ] Verificar que muestra:
  - [ ] **Precio Sugerido:** Calculado automáticamente
  - [ ] **Código:** (ej. P1, P2, etc.)
  - [ ] **% Exportación:** Del análisis
  - [ ] **Calibre:** Del análisis
  - [ ] **Tiempo restante:** Contador regresivo

#### Prueba: Cálculo de Precio Sugerido
- [ ] Ir a **Configuración → Reglas de Precio**
- [ ] Anotar valores:
  - [ ] **Precio BASE USD/TON:** ej. 2100.00
  - [ ] **Tipo de Cambio FIX:** ej. 20.50
  - [ ] **Calibre:** ej. 44-46 → Descuento 0
  - [ ] **% Exportación:** ej. 93.7% → Nivel P1 (≥80%) → Descuento 0

- [ ] **Cálculo Manual:**
  ```
  Precio BASE MXN/TON = 2100 × 20.50 = 43,050.00
  Descuento Total = 0 (P1) + 0 (calibre 44-46) = 0
  Precio Final Tonelada = 43,050 - 0 = 43,050.00
  Precio Final Kilo = 43,050 / 1000 = 43.05
  ```

- [ ] Verificar que el sistema muestra: **$43.05 MXN/kg**

#### Prueba: Autorización Manual - Aceptar Precio
- [ ] Seleccionar boleta de la tabla
- [ ] Hacer clic en **"✓ Aceptar precio"**
- [ ] Verificar que cambia status a **"Autorizado CC"**
- [ ] Verificar que desaparece de la lista de pendientes

#### Prueba: Autorización Manual - Rechazar Precio
- [ ] Seleccionar otra boleta
- [ ] Hacer clic en **"✗ Rechazar y renegociar"**
- [ ] Verificar que se envía a pestaña **"RENEGOCIAR"**

#### Prueba: Autorización Automática (4 minutos)
- [ ] Ir a **Configuración → Parámetros Generales**
- [ ] Verificar tiempo configurado (ej. 4 minutos)
- [ ] Cambiar a **1 minuto** para prueba rápida
- [ ] Crear un nuevo análisis
- [ ] En pantalla de Precio, verificar contador regresivo
- [ ] **NO hacer nada** durante 1 minuto
- [ ] Verificar que después de 1 minuto:
  - [ ] El contador muestra "Autorizando..."
  - [ ] La boleta cambia status a **"Autorizado CC"**
  - [ ] Aparece mensaje en consola

#### Prueba: Pestaña RENEGOCIAR
- [ ] Ir a pestaña **"RENEGOCIAR"**
- [ ] Verificar que aparecen boletas rechazadas
- [ ] Hacer clic en **"Renegociar Precio"**
- [ ] Seleccionar nuevo precio del dropdown:
  - [ ] P1, P2, P3... P27
  - [ ] O seleccionar **"Otro"**
- [ ] Si selecciona "Otro":
  - [ ] Verificar que aparece campo para ingresar precio manual
  - [ ] Ingresar precio personalizado (ej. 40.50)
- [ ] Ingresar **Justificación** (obligatoria):
  - [ ] Intentar guardar sin justificación (debe mostrar error)
  - [ ] Ingresar justificación (ej. "Calidad excepcional acordada con gerencia")
- [ ] Hacer clic en **"Guardar Nueva Boleta"**
- [ ] Verificar que:
  - [ ] Se crea nueva boleta con nuevo precio
  - [ ] La boleta original se marca como reemplazada
  - [ ] La nueva boleta tiene status **"Pendiente por Autorizar"**

**Importante:** Las boletas de renegociación **NO** se autorizan automáticamente

---

### 2.5 Pre-liquidación

#### Prueba: Buscar Ticket Autorizado
- [ ] Ir a **Recepción de Granos → Pre-liquidación**
- [ ] Verificar que comparte tabla con Báscula
- [ ] Buscar ticket con precio autorizado
- [ ] Verificar que muestra botón **"Pre-liquidación"**

#### Prueba: Capturar Peso Neto
- [ ] Hacer clic en **"Pre-liquidación"**
- [ ] Verificar que se abre modal
- [ ] Verificar que muestra:
  - [ ] **Peso Bruto:** Del registro de báscula
  - [ ] **Precio Autorizado:** Del análisis
  - [ ] **Calibre:** Del análisis

- [ ] Ingresar **Peso Neto** (ej. 23,850 kg)
- [ ] Verificar que se calcula automáticamente:
  - [ ] **Tara:** Peso Bruto - Peso Neto
  - [ ] Ejemplo: 25,450 - 23,850 = 1,600 kg

#### Prueba: Cálculo de Pre-liquidación
- [ ] Verificar cálculos automáticos:
  
  **Ejemplo con:**
  - Peso Neto: 23,850 kg = 23.850 toneladas
  - Precio: $43.05 MXN/kg
  - Calibre: 44-46 → Descuento 0 kg/ton

  **Cálculos:**
  ```
  Importe Bruto = Peso Neto × Precio
                = 23,850 kg × 43.05
                = $1,026,742.50

  Descuento = Toneladas × Descuento por Calibre
            = 23.850 × 0
            = $0.00

  Neto a Pagar = Importe - Descuento
               = 1,026,742.50 - 0
               = $1,026,742.50
  ```

- [ ] Verificar que el sistema muestra los mismos valores

#### Prueba: Guardar Pre-liquidación
- [ ] Revisar todos los cálculos
- [ ] Hacer clic en **"Guardar Pre-liquidación"**
- [ ] Verificar mensaje de éxito
- [ ] Verificar que el registro ahora muestra:
  - [ ] **Peso Neto:** Valor capturado
  - [ ] **Tara:** Calculada
  - [ ] **Status:** Listo para volcado

**Datos de Prueba Sugeridos:**
```
Peso Bruto: 25,450 kg
Peso Neto: 23,850 kg
Precio: $43.05/kg
Calibre: 44-46 (descuento 0)

Resultado esperado:
- Tara: 1,600 kg
- Importe: $1,026,742.50
- Descuento: $0.00
- Neto a Pagar: $1,026,742.50
```

---

### 2.6 Volcado a Bodega

#### Prueba: Ver Boletas Pendientes de Volcado
- [ ] Ir a **Recepción de Granos → Volcado**
- [ ] Verificar que aparecen boletas con pre-liquidación completa
- [ ] Verificar que muestra:
  - [ ] **No. Boleta**
  - [ ] **Productor**
  - [ ] **Peso Neto**
  - [ ] **Botón "Asignar Silo"**

#### Prueba: Asignar Silo Normal
- [ ] Hacer clic en **"Asignar Silo"**
- [ ] Seleccionar **"Silo Normal"**
- [ ] Seleccionar un silo de la lista (ej. "Silo 1A")
- [ ] Hacer clic en **"Asignar Silo"**
- [ ] Verificar que:
  - [ ] Se guarda la asignación
  - [ ] El registro muestra el silo asignado
  - [ ] La boleta cambia status a **"FINAL"**
  - [ ] Aparece la fecha de asignación

#### Prueba: Asignar Silo Pulmón
- [ ] Crear otro registro completo (Báscula → Análisis → Precio → Pre-liquidación)
- [ ] En Volcado, hacer clic en **"Asignar Silo"**
- [ ] Seleccionar **"Silo Pulmón"**
- [ ] Verificar que muestra silos pulmón configurados:
  - [ ] Silo Pulmón TL1 - Tren de Limpia 1
  - [ ] Silo Pulmón TL2 - Tren de Limpia 2
  - [ ] Silo Pulmón TL3 - Tren de Limpia 3
- [ ] Seleccionar uno
- [ ] Asignar y verificar

#### Prueba: Configurar Silos Pulmón
- [ ] Ir a **Configuración → Recepción de Granos**
- [ ] Sección **"Silos Pulmón"**
- [ ] Hacer clic en **"+ Agregar Silo Pulmón"**
- [ ] Ingresar nombre (ej. "Silo Pulmón TL4 - Tren de Limpia 4")
- [ ] Guardar
- [ ] Verificar que aparece en la lista
- [ ] Eliminar silo de prueba

#### Prueba: Ver Historial de Volcado
- [ ] En la tabla de Volcado
- [ ] Verificar que muestra:
  - [ ] Silos asignados
  - [ ] Fechas de asignación
  - [ ] Tipo de silo (Normal/Pulmón)
- [ ] Filtrar por silo
- [ ] Filtrar por fecha

---

## 3. Facturación

### 3.1 Recepción de Facturas

#### Prueba: Ver Boletas Listas para Facturar
- [ ] Ir a **Recepción de Facturas**
- [ ] Verificar que aparecen boletas con status **"FINAL"** (volcado completo)
- [ ] Hacer clic en un ticket
- [ ] Verificar que muestra todos los datos del flujo

#### Prueba: Registrar Factura
- [ ] Hacer clic en **"Recibir Factura"**
- [ ] Completar formulario:
  - [ ] **Folio Fiscal (UUID):** 36 caracteres alfanuméricos
  - [ ] **Serie:** ej. "A"
  - [ ] **Folio:** ej. "12345"
  - [ ] **Fecha de Emisión:** ej. "15/01/2026"
  - [ ] **Monto Total:** Debe coincidir con Neto a Pagar
  - [ ] **RFC Emisor:** RFC del productor
  - [ ] **Nombre Emisor:** Nombre del productor

#### Prueba: Validaciones
- [ ] **UUID:** Intentar con menos de 36 caracteres (debe mostrar error)
- [ ] **UUID:** Intentar con caracteres especiales (debe mostrar error)
- [ ] **Monto:** Intentar con monto diferente al de preliquidación (debe mostrar advertencia)
- [ ] **Fecha:** Intentar con fecha futura (debe mostrar advertencia)

#### Prueba: Subir Archivos
- [ ] **Archivo XML:**
  - [ ] Hacer clic en **"Subir XML"**
  - [ ] Seleccionar archivo (simulado)
  - [ ] Verificar que muestra nombre del archivo
- [ ] **Archivo PDF:**
  - [ ] Hacer clic en **"Subir PDF"**
  - [ ] Seleccionar archivo (simulado)
  - [ ] Verificar que muestra nombre del archivo

#### Prueba: Guardar Factura
- [ ] Con todos los campos completos
- [ ] Hacer clic en **"Guardar Factura"**
- [ ] Verificar que:
  - [ ] Se guarda correctamente
  - [ ] Cambia status a **"FACTURADO"**
  - [ ] Aparece en la lista de facturas

**Datos de Prueba Sugeridos:**
```
UUID: 123e4567-e89b-12d3-a456-426614174000
Serie: A
Folio: 12345
Fecha Emisión: 15/01/2026
Monto Total: $1,026,742.50 (del ejemplo anterior)
RFC Emisor: PEPJ800101ABC
Nombre Emisor: Juan Pérez
```

---

### 3.2 Cesión de Derechos

#### Prueba: Ver Detalle de Factura
- [ ] En la lista de facturas
- [ ] Hacer clic en **"Detalle"**
- [ ] Verificar que se abre modal con tabs
- [ ] Verificar tabs disponibles:
  - [ ] **Datos Generales**
  - [ ] **Cesión de Derechos**
  - [ ] **Historial de Pagos**

#### Prueba: Registrar Cesión de Derechos
- [ ] Ir al tab **"Cesión de Derechos"**
- [ ] Hacer clic en **"+ Registrar Cesión"**
- [ ] Completar formulario:
  - [ ] **Tipo:** Persona Física / Moral
  - [ ] **Nombre / Razón Social:** ej. "María López Gómez"
  - [ ] **RFC:** ej. "LOGM850215XYZ"
  - [ ] **Banco:** Seleccionar (ej. "BBVA Bancomer")
  - [ ] **No. Cuenta:** ej. "1234567890"
  - [ ] **CLABE:** 18 dígitos

#### Prueba: Validaciones de Cesión
- [ ] **RFC:** Validar formato
- [ ] **CLABE:** Solo acepta números
- [ ] **CLABE:** Exactamente 18 dígitos
- [ ] **Cuenta:** Solo números

#### Prueba: Subir Documento de Cesión
- [ ] Hacer clic en **"Subir Documento de Cesión"**
- [ ] Seleccionar archivo PDF (simulado)
- [ ] Verificar que muestra nombre del archivo

#### Prueba: Guardar Cesión
- [ ] Hacer clic en **"Guardar Cesión"**
- [ ] Verificar que:
  - [ ] Se guarda correctamente
  - [ ] Muestra datos de cesionario
  - [ ] Status cambia a **"LISTO PARA PAGO"**

**Datos de Prueba Sugeridos:**
```
Tipo: Persona Física
Nombre: María López Gómez
RFC: LOGM850215XYZ
Banco: BBVA Bancomer
Cuenta: 1234567890
CLABE: 012180001234567890
```

---

## 4. Pagos

### 4.1 Pagos a Productores

#### Prueba: Ver Tickets Listos para Pago
- [ ] Ir a **Pagos → Productores**
- [ ] Verificar que aparecen tickets con status **"LISTO PARA PAGO"**
- [ ] Verificar que muestra:
  - [ ] **No. Ticket**
  - [ ] **Fecha**
  - [ ] **RFC**
  - [ ] **Productor**
  - [ ] **Toneladas**
  - [ ] **Neto a Pagar**
  - [ ] **Status de Pago**

#### Prueba: Seleccionar Múltiples Tickets
- [ ] Marcar checkbox de 2-3 tickets
- [ ] Verificar que se calcula **Total Seleccionado**
- [ ] Verificar que muestra suma de montos

#### Prueba: Solicitar Pago
- [ ] Con tickets seleccionados
- [ ] Hacer clic en **"Solicitar Pago"**
- [ ] Verificar que:
  - [ ] Cambian status a **"PAGO SOLICITADO"**
  - [ ] Se registra fecha de solicitud
  - [ ] Se muestra mensaje de éxito

#### Prueba: Validación de Tope Diario
- [ ] Ir a **Configuración → Pagos**
- [ ] Verificar tope para tu sede (ej. Navojoa: $5,000,000)
- [ ] Regresar a **Pagos → Productores**
- [ ] Seleccionar tickets que excedan el tope
- [ ] Intentar solicitar pago
- [ ] Verificar que:
  - [ ] Muestra advertencia de exceso
  - [ ] Muestra monto disponible vs solicitado
  - [ ] Permite continuar o cancelar

#### Prueba: Filtros de Búsqueda
- [ ] **Por Ticket:** Buscar por número
- [ ] **Por Productor:** Buscar por nombre
- [ ] **Por RFC:** Buscar por RFC
- [ ] **Por Fecha:** Filtrar por rango
- [ ] **Por Status:** Filtrar por estado de pago
- [ ] **Solo Hoy:** Ver solo pagos del día

#### Prueba: Ver Detalle de Pago
- [ ] Hacer clic en un registro de pago
- [ ] Verificar que muestra:
  - [ ] Todos los datos del flujo completo
  - [ ] Historial de estados
  - [ ] Documentos adjuntos
  - [ ] Datos bancarios (si hay cesión)

---

### 4.2 Autorización de Pagos (Sede)

#### Prueba: Ver Solicitudes Pendientes
- [ ] Ir a **Pagos → Sede**
- [ ] Verificar que aparecen pagos con status **"PAGO SOLICITADO"**
- [ ] Verificar que muestra:
  - [ ] **Fecha de Solicitud**
  - [ ] **Sede Solicitante**
  - [ ] **Productor/Cesionario**
  - [ ] **Monto Solicitado**
  - [ ] **Tope Diario**
  - [ ] **Disponible Hoy**

#### Prueba: Verificar Tope Diario
- [ ] Verificar que muestra:
  - [ ] **Tope Configurado:** (ej. $5,000,000)
  - [ ] **Pagado Hoy:** (ej. $1,200,000)
  - [ ] **Disponible:** (ej. $3,800,000)
- [ ] Verificar indicador visual:
  - [ ] Verde: <70% del tope
  - [ ] Amarillo: 70-90% del tope
  - [ ] Rojo: >90% del tope

#### Prueba: Autorizar Pago
- [ ] Seleccionar un pago pendiente
- [ ] Hacer clic en **"Autorizar Pago"**
- [ ] Completar datos:
  - [ ] **Fecha de Autorización:** Hoy
  - [ ] **Autorizó:** Nombre del tesorero
- [ ] Hacer clic en **"Confirmar Autorización"**
- [ ] Verificar que:
  - [ ] Status cambia a **"AUTORIZADO"**
  - [ ] Se registra fecha y responsable
  - [ ] Se descuenta del disponible del día

#### Prueba: Rechazar Pago
- [ ] Seleccionar otro pago
- [ ] Hacer clic en **"Rechazar Pago"**
- [ ] Ingresar **Motivo de Rechazo** (obligatorio)
- [ ] Confirmar rechazo
- [ ] Verificar que:
  - [ ] Status cambia a **"RECHAZADO"**
  - [ ] Se registra motivo
  - [ ] Se notifica a la sede solicitante

#### Prueba: Ejecutar Pago
- [ ] Seleccionar pago **"AUTORIZADO"**
- [ ] Hacer clic en **"Ejecutar Pago"**
- [ ] Completar datos:
  - [ ] **Fecha de Pago:** Hoy
  - [ ] **Folio de Pago:** ej. "FP-2026-001234"
  - [ ] **Forma de Pago:** Transferencia/Cheque/Efectivo
  - [ ] **Banco Emisor:** Banco desde donde se paga
  - [ ] **Referencia Bancaria:** Si es transferencia
- [ ] Hacer clic en **"Confirmar Pago"**
- [ ] Verificar que:
  - [ ] Status cambia a **"PAGADO"**
  - [ ] Se registran todos los datos
  - [ ] Se genera comprobante de pago

---

## 5. Gestión de Usuarios

### 5.1 Usuarios

#### Prueba: Ver Lista de Usuarios
- [ ] Ir a **Configuración → Usuarios**
- [ ] Verificar que aparece el superusuario
- [ ] Verificar columnas:
  - [ ] **Nombre Completo**
  - [ ] **Email**
  - [ ] **Rol**
  - [ ] **Estado** (Activo/Inactivo)
  - [ ] **Acciones**

#### Prueba: Crear Nuevo Usuario
- [ ] Hacer clic en **"+ Nuevo Usuario"**
- [ ] Completar formulario:
  - [ ] **Nombre Completo:** ej. "Carlos Operador"
  - [ ] **Email:** ej. "carlos.operador@alazan.com"
  - [ ] **Rol:** Seleccionar (ej. "OPERADOR_BASCULA")
  - [ ] **Contraseña:** Mínimo 8 caracteres
  - [ ] **Confirmar Contraseña:** Debe coincidir
  - [ ] **Sede:** ej. "Navojoa"
  - [ ] **Estado:** Activo

#### Prueba: Validaciones de Usuario
- [ ] **Email:** Formato válido
- [ ] **Email:** Único (no duplicado)
- [ ] **Contraseña:** Mínimo 8 caracteres
- [ ] **Contraseñas:** Deben coincidir
- [ ] **Todos los campos:** Obligatorios

#### Prueba: Guardar Usuario
- [ ] Hacer clic en **"Guardar Usuario"**
- [ ] Verificar que:
  - [ ] Se guarda correctamente
  - [ ] Aparece en la lista
  - [ ] Se puede usar para login

#### Prueba: Editar Usuario
- [ ] Hacer clic en **"✏️ Editar"** en un usuario
- [ ] Modificar datos:
  - [ ] Cambiar nombre
  - [ ] Cambiar rol
  - [ ] Cambiar sede
- [ ] Guardar cambios
- [ ] Verificar que se actualizan

#### Prueba: Desactivar/Activar Usuario
- [ ] Hacer clic en **"🔒 Desactivar"** en un usuario activo
- [ ] Verificar que cambia a estado "Inactivo"
- [ ] Hacer clic en **"🔓 Activar"** en un usuario inactivo
- [ ] Verificar que cambia a estado "Activo"

#### Prueba: Protección del Superusuario
- [ ] Intentar eliminar al superusuario
- [ ] Verificar que:
  - [ ] No aparece botón de eliminar
  - [ ] Muestra mensaje de protección
  - [ ] No se puede desactivar

**Usuarios de Prueba Sugeridos:**
```
1. Carlos Operador
   Email: carlos.operador@alazan.com
   Rol: OPERADOR_BASCULA
   Sede: Navojoa

2. Ana Analista
   Email: ana.analista@alazan.com
   Rol: ANALISTA_LABORATORIO
   Sede: Navojoa

3. Roberto Contador
   Email: roberto.contador@alazan.com
   Rol: CONTADOR
   Sede: Navojoa

4. Laura Tesorera
   Email: laura.tesorera@alazan.com
   Rol: TESORERO
   Sede: Corporativo

5. Pedro Volcado
   Email: pedro.volcado@alazan.com
   Rol: OPERADOR_VOLCADO
   Sede: Navojoa
```

---

### 5.2 Roles

#### Prueba: Ver Lista de Roles
- [ ] Ir a **Configuración → Roles**
- [ ] Verificar que aparecen los 6 roles:
  - [ ] ADMIN
  - [ ] OPERADOR_BASCULA
  - [ ] ANALISTA_LABORATORIO
  - [ ] CONTADOR
  - [ ] TESORERO
  - [ ] OPERADOR_VOLCADO

#### Prueba: Ver Permisos por Rol
- [ ] Hacer clic en un rol
- [ ] Verificar que muestra:
  - [ ] **Nombre del Rol**
  - [ ] **Descripción**
  - [ ] **Pantallas con Acceso**
  - [ ] **Permisos Especiales**

---

### 5.3 Permisos por Pantalla

#### Prueba: Ver Matriz de Permisos
- [ ] Ir a **Configuración → Permisos por Pantalla**
- [ ] Verificar que muestra tabla matricial:
  - [ ] **Filas:** Pantallas del sistema
  - [ ] **Columnas:** Roles
  - [ ] **Celdas:** Checkboxes de permisos

#### Prueba: Configurar Permisos
- [ ] Seleccionar/deseleccionar checkboxes
- [ ] Hacer clic en **"Guardar Cambios"**
- [ ] Verificar que se guardan correctamente

---

## 6. Integridad de Datos

### 6.1 Flujo Completo End-to-End

#### Prueba: Flujo Completo de Recepción a Pago

**Objetivo:** Crear un ticket completo desde cero hasta pago

1. **Báscula:**
   - [ ] Crear nuevo registro
   - [ ] Ticket: (auto) ej. 5000
   - [ ] Productor: Juan Pérez
   - [ ] Peso Bruto: 25,450 kg
   - [ ] Guardar

2. **Análisis:**
   - [ ] Seleccionar ticket 5000
   - [ ] Completar análisis
   - [ ] Exportación: 93.7%
   - [ ] Calibre: 44-46
   - [ ] Tomar 2 fotos
   - [ ] Guardar

3. **Precio:**
   - [ ] Verificar precio sugerido
   - [ ] Aceptar precio

4. **Pre-liquidación:**
   - [ ] Buscar ticket 5000
   - [ ] Peso Neto: 23,850 kg
   - [ ] Neto a Pagar: $1,026,742.50
   - [ ] Guardar

5. **Volcado:**
   - [ ] Asignar Silo 1A
   - [ ] Confirmar

6. **Facturación:**
   - [ ] Registrar factura
   - [ ] UUID: 123e4567-e89b-12d3-a456-426614174000
   - [ ] Subir XML y PDF
   - [ ] Guardar

7. **Cesión:**
   - [ ] Registrar cesión a María López
   - [ ] CLABE: 012180001234567890
   - [ ] Guardar

8. **Pago:**
   - [ ] Solicitar pago
   - [ ] Autorizar pago (Sede)
   - [ ] Ejecutar pago
   - [ ] Folio: FP-2026-005000

**Verificación Final:**
- [ ] Ticket completo de inicio a fin
- [ ] Todos los datos consistentes
- [ ] Sin errores en ninguna etapa
- [ ] Documentos generados correctamente

---

### 6.2 Consistencia de Datos

#### Prueba: Validar Cálculos en Todo el Flujo
- [ ] Peso Bruto = Peso Neto + Tara
- [ ] Total Daños = Impurezas + R1 + Suma R2
- [ ] Exportación = 100 - Total Daños
- [ ] Suma R2 = R2 + (6 componentes)
- [ ] Importe = Peso Neto × Precio
- [ ] Neto a Pagar = Importe - Descuento

#### Prueba: Validar Estados (State Machine)
- [ ] Báscula → Análisis (solo si hay registro de báscula)
- [ ] Análisis → Precio (solo si análisis está completo)
- [ ] Precio → Pre-liquidación (solo si precio está autorizado)
- [ ] Pre-liquidación → Volcado (solo si pre-liquidación está guardada)
- [ ] Volcado → Facturación (solo si silo está asignado)
- [ ] Facturación → Pago (solo si factura está registrada)

---

## 📊 Resumen de Pruebas

### Checklist General

**Inicialización:**
- [ ] Base de datos creada e inicializada (3 scripts)
- [ ] Conexión a Supabase verificada
- [ ] Catálogos con datos iniciales
- [ ] Superusuario creado

**Funcionalidades Core:**
- [ ] Báscula: Registro completo
- [ ] Análisis: Cálculos automáticos correctos
- [ ] Boletas: Generación automática
- [ ] Precio: Autorización manual y automática
- [ ] Pre-liquidación: Cálculos de pago
- [ ] Volcado: Asignación de silos
- [ ] Facturación: Registro y documentos
- [ ] Cesión: Datos bancarios
- [ ] Pagos: Solicitud, autorización y ejecución

**Configuración:**
- [ ] Usuarios: CRUD completo
- [ ] Roles: Asignación correcta
- [ ] Permisos: Matriz funcional
- [ ] Precios: Cálculos dinámicos
- [ ] Catálogos: Editables

**Integridad:**
- [ ] Flujo completo end-to-end exitoso
- [ ] Datos consistentes entre pantallas
- [ ] Cálculos correctos en todo el flujo
- [ ] Estados válidos

---

## 🎯 Criterios de Éxito

### ✅ Sistema APROBADO si:
- [ ] Todos los módulos principales funcionan
- [ ] No hay errores críticos en consola
- [ ] Los cálculos son precisos
- [ ] El flujo completo se puede completar
- [ ] La base de datos mantiene integridad

### ⚠️ Sistema REQUIERE AJUSTES si:
- [ ] Hay errores en cálculos
- [ ] El flujo se interrumpe en algún punto
- [ ] Los datos no son consistentes
- [ ] Hay errores de validación

### ❌ Sistema NO FUNCIONAL si:
- [ ] La base de datos no se conecta
- [ ] No se pueden crear registros
- [ ] Los cálculos están incorrectos
- [ ] El flujo no se puede completar

---

**Última Actualización:** 16 de Enero, 2026  
**Versión del Sistema:** 1.0.0  
**Próxima Revisión:** Después de pruebas completas
