-- =====================================================
-- AGREGAR TABLA: sedes_catalogo
-- =====================================================
-- Script para agregar la tabla de sedes al esquema existente
-- Ejecutar este script en Supabase SQL Editor
-- =====================================================

-- -----------------------------------------------------
-- Tabla: sedes_catalogo
-- Descripción: Catálogo de sedes o centros de acopio
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS sedes_catalogo (
    id BIGSERIAL PRIMARY KEY,
    nombre_sede VARCHAR(150) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    estado VARCHAR(100) NOT NULL,
    tope_diario NUMERIC(15,2) DEFAULT 0,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_sedes_nombre ON sedes_catalogo(nombre_sede);
CREATE INDEX IF NOT EXISTS idx_sedes_activo ON sedes_catalogo(activo);

-- Comentarios
COMMENT ON TABLE sedes_catalogo IS 'Catálogo de sedes o centros de acopio con topes diarios de pago';
COMMENT ON COLUMN sedes_catalogo.tope_diario IS 'Tope diario de solicitudes de pago en pesos mexicanos';

-- Trigger para updated_at
CREATE TRIGGER update_sedes_updated_at 
BEFORE UPDATE ON sedes_catalogo 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

-- Datos iniciales (seeds)
INSERT INTO sedes_catalogo (nombre_sede, ciudad, estado, tope_diario) VALUES
('Sede Navojoa', 'Navojoa', 'Sonora', 5000000),
('Sede Hermosillo', 'Hermosillo', 'Sonora', 3000000),
('Sede Guaymas', 'Guaymas', 'Sonora', 2000000),
('Sede Obregón', 'Ciudad Obregón', 'Sonora', 4000000)
ON CONFLICT DO NOTHING;

-- Verificar que la tabla se creó correctamente
SELECT 'Tabla sedes_catalogo creada exitosamente' AS status;
SELECT COUNT(*) AS total_sedes FROM sedes_catalogo;
