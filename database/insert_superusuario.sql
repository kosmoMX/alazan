-- =====================================================
-- SCRIPT: CREAR SUPERUSUARIO Y DATOS INICIALES
-- =====================================================
-- Descripción: Inserta el superusuario protegido del sistema
-- y asegura que existan los roles básicos necesarios
-- =====================================================

-- 1. VERIFICAR Y CREAR ROLES BÁSICOS
-- =====================================================

-- Insertar rol ADMIN si no existe
INSERT INTO roles (id, nombre_rol, descripcion)
VALUES (1, 'ADMIN', 'Administrador del sistema con todos los permisos')
ON CONFLICT (id) DO UPDATE 
SET nombre_rol = EXCLUDED.nombre_rol,
    descripcion = EXCLUDED.descripcion;

-- Insertar roles adicionales si no existen
INSERT INTO roles (nombre_rol, descripcion)
VALUES 
  ('OPERADOR_BASCULA', 'Operador de báscula - Registro de pesajes'),
  ('ANALISTA_LABORATORIO', 'Analista de laboratorio - Análisis de calidad'),
  ('CONTADOR', 'Contador - Gestión de facturación y finanzas'),
  ('TESORERO', 'Tesorero - Autorización y gestión de pagos')
ON CONFLICT (nombre_rol) DO NOTHING;

-- 2. CREAR SUPERUSUARIO
-- =====================================================

-- Insertar superusuario protegido (ID = 1)
INSERT INTO usuarios (id, nombre_completo, email, rol_id, departamento, activo)
VALUES (
  1,
  'Superusuario Alazán',
  'admin@alazan.com',
  1,  -- Rol ADMIN
  'ADMINISTRACION',
  true
)
ON CONFLICT (id) DO UPDATE 
SET 
  nombre_completo = EXCLUDED.nombre_completo,
  email = EXCLUDED.email,
  rol_id = EXCLUDED.rol_id,
  departamento = EXCLUDED.departamento,
  activo = EXCLUDED.activo;

-- 3. VERIFICAR TABLA SEDES (opcional)
-- =====================================================
-- Si la tabla sedes existe, crear una sede de ejemplo

DO $$
BEGIN
  IF EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_name = 'sedes'
  ) THEN
    INSERT INTO sedes (nombre_sede, direccion, telefono, activo)
    VALUES 
      ('Sede Central', 'Dirección principal', '5551234567', true),
      ('Sede Norte', 'Zona norte', '5559876543', true)
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- =====================================================
-- RESULTADO ESPERADO:
-- =====================================================
-- ✅ Rol ADMIN creado (ID = 1)
-- ✅ Roles operativos creados
-- ✅ Superusuario creado (ID = 1, email: admin@alazan.com)
-- ✅ Sedes de ejemplo creadas (si la tabla existe)
-- =====================================================

-- VERIFICAR RESULTADOS
SELECT 'ROLES CREADOS:' as info;
SELECT id, nombre_rol, descripcion FROM roles ORDER BY id;

SELECT '' as separator;
SELECT 'SUPERUSUARIO CREADO:' as info;
SELECT 
  id, 
  nombre_completo, 
  email, 
  rol_id,
  departamento,
  activo,
  created_at
FROM usuarios 
WHERE id = 1;