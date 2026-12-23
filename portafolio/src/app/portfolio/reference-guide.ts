import data from "../../../api/professional-experience.json";
import { ExperienceReference } from "./catalog";

import content from "./guide-content.json";
interface Practice {
  steps: string[];
  alternative: string;
  history?: string;
}
export type Guide = ExperienceReference & {
  practice: Practice;
  demo: string;
  technology: boolean;
};
const practices: Record<string, Practice> = content;
const technology = (id: string): ExperienceReference =>
  data.technologies.find((item) => item.id === id)!;
const empty = { examples: [], sources: [], code: [] };
const additions: ExperienceReference[] = [
  {
    ...technology("angular"),
    id: "frontend",
    applied:
      "He desarrollado interfaces con Angular y TypeScript para sistemas empresariales, tiendas y portales de capacitación. También he trabajado con HTML, CSS, Bootstrap y jQuery en aplicaciones web e híbridas.",
    name: "Frontend",
    concept:
      "El frontend es la parte de una aplicación que las personas ven y utilizan. Organiza la información y permite actuar mediante formularios, botones y vistas.",
    stack: [
      "HTML5",
      "CSS3",
      "SCSS",
      "JavaScript",
      "TypeScript",
      "Angular",
      "RxJS",
      "Bootstrap",
      "jQuery",
      "PrimeNG",
      "Angular Material",
      "Tailwind CSS",
    ],
  },
  {
    ...technology("dotnet"),
    id: "backend",
    applied:
      "He integrado interfaces Angular con APIs REST en C# y .NET, consultas SQL y procesos de importación. En aplicaciones web e híbridas también he trabajado con PHP y MySQL.",
    name: "Backend",
    concept:
      "El backend recibe peticiones, comprueba permisos y aplica las reglas de negocio antes de leer o modificar datos.",
    stack: [
      "C#",
      ".NET",
      "ASP.NET MVC",
      "REST",
      "EF Core",
      "Node.js",
      "PHP",
      "SQL Server",
      "MySQL",
      "PostgreSQL",
    ],
  },
  {
    ...technology("sql"),
    id: "triggers",
    name: "T-SQL",
    concept:
      "T-SQL es el lenguaje de SQL Server para consultar datos, programar procedimientos y definir acciones automáticas ante cambios.",
    applied:
      "En mi trabajo con SQL Server he desarrollado consultas y procedimientos almacenados, mantenido vistas e índices y supervisado tareas con SQL Server Agent.",
    examples: [],
    code: [],
    stack: ["T-SQL", "INSERTED", "DELETED", "TRY/CATCH", "ROLLBACK"],
  },
  {
    ...technology("teradata"),
    name: "Teradata",
    concept:
      "Teradata distribuye el procesamiento de consultas entre varias unidades para analizar grandes volúmenes de información.",
    stack: ["Teradata", "QUALIFY", "DENSE_RANK", "ROW_NUMBER", "SQL"],
  },
  {
    ...empty,
    id: "warehouse",
    name: "Data Warehouse",
    icon: "",
    concept:
      "Un Data Warehouse reúne datos históricos de distintas fuentes para comparar periodos con criterios consistentes.",
    applied:
      "He administrado almacenes de datos, desarrollado cargas ETL con SSIS y revisado incidencias para mantener los reportes actualizados.",
    stack: ["DWH", "SCD 2", "SSIS", "ETL", "SQL Server Agent"],
  },
  {
    ...empty,
    id: "hadoop",
    name: "Hadoop",
    icon: "",
    concept:
      "Hadoop permite almacenar archivos y repartir su procesamiento entre varios equipos.",
    applied:
      "El laboratorio reproduce la limpieza y suma de movimientos en SQLite. Incluye el código de Hadoop Streaming para consultar la implementación distribuida.",
    stack: ["Hadoop Streaming", "MapReduce", "Python", "HDFS"],
  },
];
export const technologies = data.technologies.flatMap((item) =>
  item.id === "sql"
    ? [item, { id: "triggers", name: "T-SQL" }]
    : item.id === "teradata"
      ? [
          { id: "teradata", name: "Teradata" },
          { id: "warehouse", name: "Data Warehouse" },
        ]
      : [item],
);
const demos: Record<string, string> = { frontend: "commerce", backend: "sql" };
export function guideFor(id: string): Guide | null {
  const entry = [...additions, ...data.technologies, ...data.cases].find(
    (item) => item.id === id,
  );
  return entry
    ? {
        ...entry,
        technology: !data.cases.some((item) => item.id === id),
        demo: demos[id] ?? id,
        practice: practices[id],
      }
    : null;
}
