# Modelo Entidad-Relación (MER) y Diagramas UML

## 1. Modelo Entidad-Relación (PostgreSQL)

```mermaid
erDiagram
    USUARIOS ||--o{ DOCUMENTOS : sube
    CATEGORIAS ||--o{ DOCUMENTOS : clasifica
    DOCUMENTOS ||--o| ANALISIS_IA : posee
    USUARIOS ||--o{ HISTORIAL_CONSULTAS : realiza

    USUARIOS {
        int id PK
        string nombre
        string email UK
        string password_hash
        string rol
        boolean activo
        datetime creado_en
    }

    CATEGORIAS {
        int id PK
        string nombre UK
        string descripcion
        boolean activa
        datetime creado_en
    }

    DOCUMENTOS {
        int id PK
        string titulo
        string nombre_archivo
        string ruta_almacenamiento
        string tipo_mime
        int tamano_bytes
        text texto_extraido
        string estado
        int usuario_id FK
        int categoria_id FK
        datetime creado_en
        datetime actualizado_en
    }

    ANALISIS_IA {
        int id PK
        int documento_id FK
        text resumen
        text palabras_clave
        string categoria_sugerida
        float puntaje_calidad
        datetime generado_en
    }

    HISTORIAL_CONSULTAS {
        int id PK
        int usuario_id FK
        string termino_busqueda
        int resultados_encontrados
        datetime fecha_consulta
    }
```

---

## 2. Diagrama de Casos de Uso (UML)

```mermaid
flowchart LR
    U((Usuario))
    A((Administrador))

    UC1([Iniciar sesión / Registrarse])
    UC2([Cargar documento])
    UC3([Extraer texto y generar resumen IA])
    UC4([Buscar y filtrar documentos])
    UC5([Ver ficha y descargar documento])
    UC6([Gestionar categorías])
    UC7([Ver Dashboard y métricas])

    U --> UC1
    U --> UC2
    U --> UC3
    U --> UC4
    U --> UC5
    U --> UC7

    A --> UC1
    A --> UC6
    A --> UC7
    A --> UC4
```

---

## 3. Diagrama de Clases (Arquitectura Backend FastAPI)

```mermaid
classDiagram
    class Usuario {
        +int id
        +str nombre
        +str email
        +str rol
        +bool activo
        +verificar_password(plain) bool
    }

    class Categoria {
        +int id
        +str nombre
        +str descripcion
        +bool activa
    }

    class Documento {
        +int id
        +str titulo
        +str nombre_archivo
        +str tipo_mime
        +str texto_extraido
        +str estado
        +int usuario_id
        +int categoria_id
    }

    class AnalisisIA {
        +int id
        +int documento_id
        +str resumen
        +str palabras_clave
        +str categoria_sugerida
        +float puntaje_calidad
    }

    class ExtractorTextoService {
        +extraer(ruta_archivo, tipo_mime) str
    }

    class ResumenIAService {
        +generar_resumen(texto) AnalisisIA
    }

    Usuario "1" --> "0..*" Documento : sube
    Categoria "1" --> "0..*" Documento : agrupa
    Documento "1" --> "0..1" AnalisisIA : tiene
    ExtractorTextoService ..> Documento : procesa
    ResumenIAService ..> AnalisisIA : produce
```
