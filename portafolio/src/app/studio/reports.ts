interface Report {
  topic: string;
  title: string;
  primary: string;
  alternate: string;
  metric: string;
  description: string;
}
export const reports: Record<string, Report> = {
  sql: {
    topic: "SQL Server",
    title: "Conciliación de pagos",
    primary: "Pagos vigentes",
    alternate: "Sin depurar",
    metric: "paid",
    description:
      "Compara el último pago con la suma de todas sus revisiones. Importes en centavos.",
  },
  warehouse: {
    topic: "Data Warehouse",
    title: "SCD 2",
    primary: "Histórico",
    alternate: "Actual",
    metric: "amount",
    description:
      "Compara las ventas por segmento en la fecha de compra y en la actualidad.",
  },
  triggers: {
    topic: "Triggers",
    title: "Auditoría de inventario",
    primary: "Salida",
    alternate: "Salida + entrada",
    metric: "new_qty",
    description: "El trigger registra solo cambios efectivos de existencias.",
  },
  teradata: {
    topic: "Teradata",
    title: "DENSE_RANK",
    primary: "Top 1",
    alternate: "Top 2",
    metric: "revenue",
    description: "Clasifica productos por región y conserva los empates.",
  },
  hadoop: {
    topic: "Hadoop",
    title: "MapReduce",
    primary: "Depurado",
    alternate: "Sin depurar",
    metric: "cents",
    description:
      "Agrupa movimientos por día y región, excluyendo duplicados y conflictos.",
  },
};
