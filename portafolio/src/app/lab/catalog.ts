import * as commerce from "./scenarios/commerce";
import * as learning from "./scenarios/learning";
import * as automation from "./scenarios/automation";
import * as enterprise from "./scenarios/enterprise";
import * as portfolio from "./scenarios/portfolio";
import * as hybrid from "./scenarios/hybrid";
import * as documents from "./scenarios/documents";
import * as recovery from "./scenarios/recovery";
import * as contact from "./scenarios/contact";
import * as angular from "./scenarios/angular";
import * as dotnet from "./scenarios/dotnet";
import * as mvc from "./scenarios/mvc";
import * as sql from "./scenarios/sql";
import * as teradata from "./scenarios/teradata";
import * as etl from "./scenarios/etl";
import * as azure from "./scenarios/azure";
import * as ai from "./scenarios/ai";
import * as email from "./scenarios/email";
export const scenarios = {
  commerce: {
    title: "Descuento por volumen",
    results: commerce.samples.map((input) => ({
      input,
      output: commerce.run(input),
    })),
  },
  learning: {
    title: "Progreso del curso",
    results: learning.samples.map((input) => ({
      input,
      output: learning.run(input),
    })),
  },
  automation: {
    title: "Reintentos con espera creciente",
    results: automation.samples.map((input) => ({
      input,
      output: automation.run(input),
    })),
  },
  enterprise: {
    title: "Ventas por región",
    results: enterprise.samples.map((input) => ({
      input,
      output: enterprise.run(input),
    })),
  },
  portfolio: {
    title: "Atajos del asistente por palabra clave",
    results: portfolio.samples.map((input) => ({
      input,
      output: portfolio.run(input),
    })),
  },
  hybrid: {
    title: "Cola de sincronización móvil",
    results: hybrid.samples.map((input) => ({
      input,
      output: hybrid.run(input),
    })),
  },
  documents: {
    title: "Paginación de un catálogo",
    results: documents.samples.map((input) => ({
      input,
      output: documents.run(input),
    })),
  },
  recovery: {
    title: "Detección de archivos faltantes",
    results: recovery.samples.map((input) => ({
      input,
      output: recovery.run(input),
    })),
  },
  contact: {
    title: "Validación de un mensaje",
    results: contact.samples.map((input) => ({
      input,
      output: contact.run(input),
    })),
  },
  angular: {
    title: "Filtrado de una lista",
    results: angular.samples.map((input) => ({
      input,
      output: angular.run(input),
    })),
  },
  dotnet: {
    title: "Respuesta de una API por ID",
    results: dotnet.samples.map((input) => ({
      input,
      output: dotnet.run(input),
    })),
  },
  mvc: {
    title: "Selección de vista por rol",
    results: mvc.samples.map((input) => ({ input, output: mvc.run(input) })),
  },
  sql: {
    title: "Intervalo de fechas semiabierto",
    results: sql.samples.map((input) => ({ input, output: sql.run(input) })),
  },
  teradata: {
    title: "Clasificación con empates",
    results: teradata.samples.map((input) => ({
      input,
      output: teradata.run(input),
    })),
  },
  etl: {
    title: "Limpieza y deduplicación",
    results: etl.samples.map((input) => ({ input, output: etl.run(input) })),
  },
  azure: {
    title: "Escalado por carga",
    results: azure.samples.map((input) => ({
      input,
      output: azure.run(input),
    })),
  },
  ai: {
    title: "Selección de contexto por coincidencias",
    results: ai.samples.map((input) => ({ input, output: ai.run(input) })),
  },
  email: {
    title: "Clasificación de respuestas SMTP",
    results: email.samples.map((input) => ({
      input,
      output: email.run(input),
    })),
  },
};
