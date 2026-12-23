import data from "../../../api/professional-experience.json";
import { ExperienceReference } from "./catalog";

export type Guide = ExperienceReference & {
  application: string;
  demo: string;
  technology: boolean;
};
const applications: Record<string, string> = {
  frontend:
    "Se diseña cada pantalla para que el usuario pueda buscar, editar y comprobar el resultado sin perder el contexto.",
  backend:
    "Una API valida la solicitud, consulta la base de datos y devuelve a la interfaz solo los campos necesarios.",
  sql: "Se cruzan pedidos y pagos por identificador y se conserva la última revisión de cada pago antes de calcular el saldo.",
  triggers:
    "Un trigger compara las filas anteriores y posteriores a una actualización y registra las cantidades que cambiaron.",
  teradata:
    "DENSE_RANK clasifica las ventas en cada región. QUALIFY selecciona las posiciones solicitadas sin eliminar empates.",
  warehouse:
    "Una dimensión SCD tipo 2 conserva cada versión con sus fechas de vigencia. Así, una venta se atribuye al segmento que correspondía cuando ocurrió.",
  hadoop:
    "MapReduce agrupa eventos por clave, descarta duplicados y suma importes por región y día.",
  commerce:
    "Se reserva inventario por prioridad y se indica qué cantidad queda pendiente de surtir.",
  learning:
    "Se valida el mejor intento de cada módulo antes de acreditar el curso.",
  automation:
    "Se distingue un error temporal de uno permanente para decidir si reintentar o pedir revisión.",
  enterprise:
    "Se mide el tiempo de atención sin descontar dos veces las pausas que se superponen.",
  portfolio:
    "Se reutiliza el audio disponible y se agrupan las solicitudes de una misma voz y texto.",
  hybrid:
    "Al recuperar la conexión se comparan versiones para evitar duplicados y detectar ediciones simultáneas.",
  documents:
    "Un índice relaciona el rango de páginas solicitado con los capítulos que debe cargar el visor.",
  recovery:
    "Se comprueba que cada copia incremental dependa de una cadena de respaldos válida.",
  contact:
    "Se valida el consentimiento y se evita que dos clics generen envíos duplicados.",
  angular:
    "En un buscador, la vista conserva la respuesta más reciente aunque otra consulta termine después.",
  dotnet:
    "La API compara versiones antes de guardar para evitar que una edición sobrescriba otra.",
  mvc: "El controlador comprueba el rol y el ámbito del usuario antes de preparar los datos que verá en pantalla.",
  etl: "Se normalizan claves y se separan registros inválidos o antiguos antes de cargar el lote.",
  azure:
    "Se ajusta la capacidad al tráfico y se espera a que baje de forma sostenida antes de retirar recursos.",
  ai: "Se seleccionan fragmentos públicos relevantes para responder la pregunta dentro del límite de contexto.",
  email:
    "El último código SMTP de cada destinatario determina si se reintenta la entrega o se revisa el fallo.",
};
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
        application: applications[id],
      }
    : null;
}
