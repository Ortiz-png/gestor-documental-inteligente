-- ============================================================================
-- PostgreSQL 18 database dump — DocuMind IA (Gestor Documental Inteligente)
-- Proyecto #21 | SENA ADSO Ficha 3407799 | Aprendiz: Santiago Ortiz Claros
-- Sprint 2: Esquema DDL, Indices GIN FTS y Datos Semilla
-- ============================================================================

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SET timezone = 'UTC';

BEGIN;

-- Limpieza controlada para importacion limpia
DROP TABLE IF EXISTS historial_consultas CASCADE;
DROP TABLE IF EXISTS analisis_ia CASCADE;
DROP TABLE IF EXISTS documentos CASCADE;
DROP TABLE IF EXISTS categorias CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- ----------------------------------------------------------------------------
-- 1. Tabla: usuarios
-- ----------------------------------------------------------------------------
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'usuario' CHECK (rol IN ('admin', 'usuario')),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_usuarios_email ON usuarios (email);

-- ----------------------------------------------------------------------------
-- 2. Tabla: categorias
-- ----------------------------------------------------------------------------
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT NOT NULL DEFAULT '',
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_categorias_nombre ON categorias (nombre);

-- ----------------------------------------------------------------------------
-- 3. Tabla: documentos
-- ----------------------------------------------------------------------------
CREATE TABLE documentos (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    nombre_archivo VARCHAR(255) NOT NULL,
    ruta_almacenamiento TEXT NOT NULL,
    tipo_mime VARCHAR(100) NOT NULL,
    tamano_bytes BIGINT NOT NULL CHECK (tamano_bytes >= 0),
    texto_extraido TEXT NOT NULL DEFAULT '',
    estado VARCHAR(20) NOT NULL DEFAULT 'Borrador' CHECK (estado IN ('Borrador', 'Revisión', 'Aprobado', 'Archivado')),
    eliminado BOOLEAN NOT NULL DEFAULT FALSE,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    categoria_id INTEGER NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_documentos_titulo ON documentos (titulo);
CREATE INDEX ix_documentos_estado ON documentos (estado);
CREATE INDEX ix_documentos_eliminado ON documentos (eliminado);
CREATE INDEX ix_documentos_usuario_id ON documentos (usuario_id);
CREATE INDEX ix_documentos_categoria_id ON documentos (categoria_id);
CREATE INDEX idx_documentos_fts_gin ON documentos USING GIN (to_tsvector('spanish', coalesce(titulo, '') || ' ' || coalesce(texto_extraido, '')));

-- ----------------------------------------------------------------------------
-- 4. Tabla: analisis_ia
-- ----------------------------------------------------------------------------
CREATE TABLE analisis_ia (
    id SERIAL PRIMARY KEY,
    documento_id INTEGER NOT NULL UNIQUE REFERENCES documentos(id) ON DELETE CASCADE,
    resumen TEXT NOT NULL DEFAULT '',
    palabras_clave JSONB NOT NULL DEFAULT '[]'::jsonb,
    categoria_sugerida VARCHAR(100) NOT NULL DEFAULT '',
    puntaje_calidad DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    hallazgos JSONB NOT NULL DEFAULT '[]'::jsonb,
    estado_ia VARCHAR(30) NOT NULL DEFAULT 'completado',
    generado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. Tabla: historial_consultas
-- ----------------------------------------------------------------------------
CREATE TABLE historial_consultas (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    termino_busqueda VARCHAR(255) NOT NULL,
    resultados_encontrados INTEGER NOT NULL DEFAULT 0,
    fecha_consulta TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_historial_consultas_usuario_id ON historial_consultas (usuario_id);

-- ============================================================================
-- DATOS SEMILLA (SEED DEMO)
-- ============================================================================

INSERT INTO usuarios (id, nombre, email, password_hash, rol, activo) VALUES
(1, 'Santiago Ortiz Claros', 'admin@documind.co', '$argon2id$v=19$m=65536,t=3,p=4$/zEriVwvsyuxVp8rCbPrOA$Z9yuj2c2G7431QhcvSfIsDrM0ad7lhMqHiFjAYFPfOM', 'admin', TRUE),
(2, 'Laura Mendoza', 'usuario@documind.co', '$argon2id$v=19$m=65536,t=3,p=4$nzErLvGRZeD+gZIt9255OQ$H88ZGA4IhOGqNydHAo/665FLLvYOelJKtW8zYjwQy8o', 'usuario', TRUE);

INSERT INTO categorias (id, nombre, descripcion, activa) VALUES
(1, 'Técnico', 'Documentación de arquitectura, APIs, manuales y guías de despliegue.', TRUE),
(2, 'Contratos', 'Acuerdos de confidencialidad, políticas y anexos legales.', TRUE),
(3, 'Finanzas', 'Presupuestos, reportes de costos e informes financieros.', TRUE),
(4, 'Académico', 'Entregables ADSO, SRS, actas de sprint y guías de pruebas.', TRUE);

INSERT INTO documentos (id, titulo, nombre_archivo, ruta_almacenamiento, tipo_mime, tamano_bytes, texto_extraido, estado, eliminado, usuario_id, categoria_id) VALUES (1, 'Arquitectura Backend FastAPI y PostgreSQL', 'arquitectura_fastapi_v2.txt', 'storage/seed_arquitectura_fastapi_v2.txt', 'text/plain', 280, 'El backend del Gestor Documental Inteligente se implementa en Python 3.12 con FastAPI y PostgreSQL 18. Incluye autenticación OAuth2 con JWT y Argon2id, validación estricta de archivos PDF/DOCX/TXT, extracción automática de texto e índices GIN para búsqueda Full-Text Search.', 'Aprobado', FALSE, 1, 1);
INSERT INTO analisis_ia (documento_id, resumen, palabras_clave, categoria_sugerida, puntaje_calidad, hallazgos, estado_ia) VALUES (1, 'El backend del Gestor Documental Inteligente se implementa en Python 3.12 con FastAPI y PostgreSQL 18. Incluye autenticación OAuth2 con JWT y Argon2id, validación estricta de archivos PDF/DOCX/TXT, extracción automática de texto e índices GIN para búsqueda Full-Text Search.', '["Backend", "FastAPI", "PostgreSQL", "Arquitectura", "Gestor"]'::jsonb, 'Técnico', 97.0, '[{"tipo": "ok", "texto": "Texto extraído con buena densidad (274 caracteres)."}, {"tipo": "ok", "texto": "Título descriptivo y metadatos base completos."}, {"tipo": "ok", "texto": "Codificación UTF-8 limpia sin caracteres corruptos."}]'::jsonb, 'completado_local');
INSERT INTO documentos (id, titulo, nombre_archivo, ruta_almacenamiento, tipo_mime, tamano_bytes, texto_extraido, estado, eliminado, usuario_id, categoria_id) VALUES (2, 'Contrato de Confidencialidad Proveedores TI', 'nda_proveedores_2026.txt', 'storage/seed_nda_proveedores_2026.txt', 'text/plain', 207, 'Cláusula de confidencialidad: las partes se comprometen a proteger la información técnica, credenciales y código fuente durante 36 meses conforme a la Ley 1581 de 2012 de protección de datos personales.', 'Revisión', FALSE, 1, 2);
INSERT INTO analisis_ia (documento_id, resumen, palabras_clave, categoria_sugerida, puntaje_calidad, hallazgos, estado_ia) VALUES (2, 'Cláusula de confidencialidad: las partes se comprometen a proteger la información técnica, credenciales y código fuente durante 36 meses conforme a la Ley 1581 de 2012 de protección de datos personales.', '["Confidencialidad", "Contrato", "Proveedores", "Cláusula", "Partes"]'::jsonb, 'Contratos', 97.0, '[{"tipo": "ok", "texto": "Texto extraído con buena densidad (202 caracteres)."}, {"tipo": "ok", "texto": "Título descriptivo y metadatos base completos."}, {"tipo": "ok", "texto": "Codificación UTF-8 limpia sin caracteres corruptos."}]'::jsonb, 'completado_local');
INSERT INTO documentos (id, titulo, nombre_archivo, ruta_almacenamiento, tipo_mime, tamano_bytes, texto_extraido, estado, eliminado, usuario_id, categoria_id) VALUES (3, 'Presupuesto Anual Infraestructura Cloud 2026', 'presupuesto_infra_2026.txt', 'storage/seed_presupuesto_infra_2026.txt', 'text/plain', 205, 'El presupuesto anual contempla servidores Linux para FastAPI, instancia PostgreSQL 18 con respaldos diarios automatizados y cuota de procesamiento IA para resúmenes ejecutivos y clasificación documental.', 'Aprobado', FALSE, 1, 3);
INSERT INTO analisis_ia (documento_id, resumen, palabras_clave, categoria_sugerida, puntaje_calidad, hallazgos, estado_ia) VALUES (3, 'El presupuesto anual contempla servidores Linux para FastAPI, instancia PostgreSQL 18 con respaldos diarios automatizados y cuota de procesamiento IA para resúmenes ejecutivos y clasificación documental.', '["Presupuesto", "Anual", "Infraestructura", "Cloud", "Contempla"]'::jsonb, 'Técnico', 97.0, '[{"tipo": "ok", "texto": "Texto extraído con buena densidad (203 caracteres)."}, {"tipo": "ok", "texto": "Título descriptivo y metadatos base completos."}, {"tipo": "ok", "texto": "Codificación UTF-8 limpia sin caracteres corruptos."}]'::jsonb, 'completado_local');
INSERT INTO documentos (id, titulo, nombre_archivo, ruta_almacenamiento, tipo_mime, tamano_bytes, texto_extraido, estado, eliminado, usuario_id, categoria_id) VALUES (4, 'Guía de Pruebas Funcionales con Pytest', 'guia_pytest_adso.txt', 'storage/seed_guia_pytest_adso.txt', 'text/plain', 203, 'Manual práctico ADSO Ficha 3407799 para ejecutar pruebas automatizadas en FastAPI con pytest y httpx TestClient validando autenticación JWT, control RBAC, carga de documentos y búsquedas inteligentes.', 'Aprobado', FALSE, 1, 4);
INSERT INTO analisis_ia (documento_id, resumen, palabras_clave, categoria_sugerida, puntaje_calidad, hallazgos, estado_ia) VALUES (4, 'Manual práctico ADSO Ficha 3407799 para ejecutar pruebas automatizadas en FastAPI con pytest y httpx TestClient validando autenticación JWT, control RBAC, carga de documentos y búsquedas inteligentes.', '["Pruebas", "Pytest", "Guía", "Funcionales", "Manual"]'::jsonb, 'Académico', 97.0, '[{"tipo": "ok", "texto": "Texto extraído con buena densidad (200 caracteres)."}, {"tipo": "ok", "texto": "Título descriptivo y metadatos base completos."}, {"tipo": "ok", "texto": "Codificación UTF-8 limpia sin caracteres corruptos."}]'::jsonb, 'completado_local');

INSERT INTO historial_consultas (usuario_id, termino_busqueda, resultados_encontrados) VALUES
(1, 'FastAPI PostgreSQL', 2),
(1, 'confidencialidad', 1),
(2, 'pytest', 1);

-- Sincronizacion de secuencias SERIAL
SELECT setval(pg_get_serial_sequence('usuarios', 'id'), COALESCE((SELECT MAX(id) FROM usuarios), 1));
SELECT setval(pg_get_serial_sequence('categorias', 'id'), COALESCE((SELECT MAX(id) FROM categorias), 1));
SELECT setval(pg_get_serial_sequence('documentos', 'id'), COALESCE((SELECT MAX(id) FROM documentos), 1));
SELECT setval(pg_get_serial_sequence('analisis_ia', 'id'), COALESCE((SELECT MAX(id) FROM analisis_ia), 1));
SELECT setval(pg_get_serial_sequence('historial_consultas', 'id'), COALESCE((SELECT MAX(id) FROM historial_consultas), 1));

COMMIT;
