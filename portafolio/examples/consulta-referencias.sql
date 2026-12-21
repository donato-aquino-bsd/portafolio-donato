-- Ejemplo de consulta con referencias públicas del portafolio.
-- Acoto por tipo y por nombre; no utilizo datos ni conexiones de clientes.
DECLARE @Tipo nvarchar(20) = N'Tecnología';
DECLARE @Termino nvarchar(100) = N'Angular';

DECLARE @Referencias TABLE (
    Id varchar(40) PRIMARY KEY,
    Tipo nvarchar(20) NOT NULL,
    Nombre nvarchar(120) NOT NULL
);

INSERT INTO @Referencias (Id, Tipo, Nombre)
VALUES
    (N'angular', N'Tecnología', N'Angular'),
    (N'dotnet', N'Tecnología', N'.NET / C#'),
    (N'mvc', N'Tecnología', N'MVC'),
    (N'sql', N'Tecnología', N'SQL Server'),
    (N'teradata', N'Tecnología', N'Teradata / Data Warehouse'),
    (N'etl', N'Tecnología', N'ETL / SSIS'),
    (N'azure', N'Tecnología', N'Microsoft Azure / Cloud'),
    (N'ai', N'Tecnología', N'Inteligencia artificial aplicada'),
    (N'email', N'Tecnología', N'Correo e integraciones'),
    (N'commerce', N'Experiencia', N'Comercio electrónico'),
    (N'learning', N'Experiencia', N'Capacitación y gestión'),
    (N'automation', N'Experiencia', N'Automatización de procesos'),
    (N'enterprise', N'Experiencia', N'Sistemas empresariales y datos'),
    (N'portfolio', N'Experiencia', N'Asistente y experiencia interactiva'),
    (N'hybrid', N'Experiencia', N'Desarrollo web y móvil híbrido'),
    (N'documents', N'Experiencia', N'Catálogos y documentos interactivos'),
    (N'recovery', N'Experiencia', N'Sincronización y recuperación de datos'),
    (N'contact', N'Experiencia', N'Contacto y notificaciones');

-- Devuelvo únicamente las columnas necesarias y con un orden estable.
SELECT Id, Tipo, Nombre
FROM @Referencias
WHERE Tipo = @Tipo
  AND Nombre LIKE N'%' + @Termino + N'%'
ORDER BY Nombre, Id;
