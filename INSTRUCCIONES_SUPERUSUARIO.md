# 🔐 INSTRUCCIONES PARA CREAR EL SUPERUSUARIO

## ⚠️ IMPORTANTE
Debes ejecutar este script en Supabase ANTES de usar las funciones de gestión de usuarios y roles.

---

## 📋 PASOS PARA EJECUTAR EL SCRIPT

### **1️⃣ Abrir Supabase SQL Editor**

1. Ve a tu proyecto de Supabase: https://supabase.com/dashboard
2. Selecciona el proyecto: **tlgrhbjsutxboavfhkmi** (Diseño de pantalla)
3. En el menú lateral, busca **SQL Editor**
4. Click en **"+ New query"**

---

### **2️⃣ Copiar y Pegar el Script**

1. Abre el archivo: `/database/insert_superusuario.sql`
2. Copia TODO el contenido del archivo
3. Pégalo en el SQL Editor de Supabase

---

### **3️⃣ Ejecutar el Script**

1. Haz click en el botón **"Run"** (o presiona Ctrl+Enter / Cmd+Enter)
2. Espera unos segundos
3. Deberías ver mensajes de confirmación en la parte inferior

---

### **4️⃣ Verificar Resultados**

El script debería mostrar:

```
ROLES CREADOS:
+----+-------------------------+---------------------------------------------------+
| id | nombre_rol              | descripcion                                       |
+----+-------------------------+---------------------------------------------------+
| 1  | ADMIN                   | Administrador del sistema con todos los permisos  |
| 2  | OPERADOR_BASCULA        | Operador de báscula - Registro de pesajes        |
| 3  | ANALISTA_LABORATORIO    | Analista de laboratorio - Análisis de calidad    |
| 4  | CONTADOR                | Contador - Gestión de facturación y finanzas     |
| 5  | TESORERO                | Tesorero - Autorización y gestión de pagos       |
+----+-------------------------+---------------------------------------------------+

SUPERUSUARIO CREADO:
+----+---------------------+--------------------+--------+--------+
| id | nombre              | email              | rol_id | activo |
+----+---------------------+--------------------+--------+--------+
| 1  | Superusuario Alazán | admin@alazan.com   | 1      | true   |
+----+---------------------+--------------------+--------+--------+
```

---

## ✅ VERIFICACIÓN MANUAL

Si quieres verificar manualmente que todo se creó correctamente:

### **Ver Roles:**
```sql
SELECT * FROM roles ORDER BY id;
```

### **Ver Superusuario:**
```sql
SELECT id, nombre, email, rol_id, activo FROM usuarios WHERE id = 1;
```

---

## 🎯 DESPUÉS DE EJECUTAR

Una vez ejecutado el script, podrás:

1. **✅ Acceder a Configuración → Usuarios**
   - Ver, crear, editar y eliminar usuarios
   - El superusuario (admin@alazan.com) estará protegido

2. **✅ Acceder a Configuración → Roles**
   - Ver, crear, editar y eliminar roles
   - Los roles ADMIN y SUPERUSUARIO estarán protegidos

---

## 🔒 PROTECCIONES DEL SISTEMA

### **Superusuario Protegido:**
- **ID:** 1
- **Email:** admin@alazan.com
- **Rol:** ADMIN
- **NO se puede eliminar** desde la interfaz

### **Roles Protegidos:**
- **ADMIN:** Rol del superusuario
- **SUPERUSUARIO:** Rol especial del sistema
- **NO se pueden eliminar** desde la interfaz
- **Se puede editar la descripción** pero NO el nombre

---

## ⚠️ NOTAS IMPORTANTES

1. **Si ya ejecutaste el script anteriormente:**
   - El script usa `ON CONFLICT` para actualizar en lugar de duplicar
   - Es seguro ejecutarlo múltiples veces

2. **Si la tabla `sedes` no existe:**
   - El script ignora ese paso automáticamente
   - No afecta al funcionamiento de usuarios y roles

3. **Errores comunes:**
   - Si aparece "table does not exist": Primero ejecuta `/database/quick_init.sql`
   - Si aparece "duplicate key": Es normal, significa que ya existe

---

## 🚀 ¿LISTO?

1. ✅ Ejecuta el script `/database/insert_superusuario.sql` en Supabase
2. ✅ Verifica que el superusuario se creó correctamente
3. ✅ Abre la aplicación → Configuración → Usuarios
4. ✅ Abre la aplicación → Configuración → Roles
5. ✅ ¡Todo listo para gestionar usuarios y roles!

---

**¿Necesitas ayuda?** Revisa la consola de Supabase para ver errores detallados.
