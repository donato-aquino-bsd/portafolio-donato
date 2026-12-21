import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'api/professional-experience.json'),'utf8'));
const rows=[...data.technologies.map(item=>({...item,type:'Tecnología'})),...data.cases.map(item=>({...item,type:'Experiencia'}))];
const quote=value=>"N'"+value.replaceAll("'","''")+"'";
// Genero el ejemplo desde la misma fuente pública para no mantener filas distintas.
const sql=`-- Ejemplo de consulta con referencias públicas del portafolio.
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
${rows.map(item=>`    (${quote(item.id)}, ${quote(item.type)}, ${quote(item.name)})`).join(',\n')};

-- Devuelvo únicamente las columnas necesarias y con un orden estable.
SELECT Id, Tipo, Nombre
FROM @Referencias
WHERE Tipo = @Tipo
  AND Nombre LIKE N'%' + @Termino + N'%'
ORDER BY Nombre, Id;
`;
fs.writeFileSync(path.join(root,'examples/consulta-referencias.sql'),sql);
console.log(JSON.stringify({rows:rows.length,output:'examples/consulta-referencias.sql'}));
