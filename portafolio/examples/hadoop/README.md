# Hadoop Streaming · Depuración de movimientos

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Calcular el neto diario de un mes a partir de archivos con devoluciones, duplicados y cantidades contradictorias. Cada evento tiene una identidad única dentro de región y día.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Código Python](stream.py)

![Calidad de movimientos](comparison.svg)

## Entrada

| Región | Día | Evento | Centavos | Tratamiento |
|---|---:|---:|---:|---|
|N|1|1|1000 × 2|Contar una vez|
|N|1|2|−150|Devolución|
|N|2|3|600|Aceptar|
|S|1|4|450|Aceptar|
|S|1|5|200 y 250|Excluir por conflicto|
|X|1|6|120|Región inválida|

## Procesamiento

```mermaid
flowchart LR
  A[8 filas] --> B[7 registros válidos]
  B --> C[4 eventos únicos]
  C --> D[3 totales diarios]
  A --> E[1 rechazo]
  B --> F[1 conflicto]
```

La primera etapa distribuye por región, día y evento. El reductor acepta un importe distinto por clave. La segunda etapa cambia la clave a región y día para sumar sin depender del número de reductores.

```python
"""Hadoop Streaming. El primer tabulador separa clave y valor."""
import json
import sys
from itertools import groupby


def reduce_events(lines):
    # Una clave por evento. Un importe contradictorio se aísla.
    for key, rows in groupby(lines, key=lambda s: s.split("\t")[0]):
        amounts = {int(row.split("\t")[1]) for row in rows}
        if len(amounts) != 1:
            print("reporter:counter:Quality,Conflict,1", file=sys.stderr)
            continue
        yield f"{key.rsplit(':', 1)[0]}\t{amounts.pop()}"


def totals(lines):
    for key, rows in groupby(lines, key=lambda s: s.split("\t")[0]):
        yield key + "\t" + str(sum(int(row.split("\t")[1]) for row in rows))


```

## Resultado

| Región | Día | Centavos netos |
|---|---:|---:|
|N|1|850|
|N|2|600|
|S|1|450|

Desde la carpeta del ejemplo, `python stream.py` lee [events.jsonl](events.jsonl) y valida las dos etapas con ordenación local. Los contadores distinguen la fila inválida del conflicto. Para volúmenes grandes, monitorizar claves con demasiados importes distintos y enviar conflictos a una cola de revisión.

<details><summary>Configuración para un clúster</summary>

El lanzador requiere Hadoop Streaming, Python 3 en los nodos, una ruta de entrada y otra nueva de salida. Se probó el procesamiento en Python local. La distribución en HDFS queda pendiente de validación.

[Abrir stream.sh](stream.sh)

```bash
#!/usr/bin/env bash
# Las rutas HDFS de salida deben ser nuevas. No se sobrescriben.
set -eu
: "${STREAMING_JAR:?Set STREAMING_JAR to the Hadoop Streaming jar}"
: "${INPUT:?Set INPUT to an HDFS path containing events.jsonl}"
: "${OUTPUT:?Set OUTPUT to a new HDFS path}"
hadoop jar "$STREAMING_JAR" -files stream.py -input "$INPUT" -output "$OUTPUT-stage" \
  -mapper "python3 stream.py map" -reducer "python3 stream.py dedup"
hadoop jar "$STREAMING_JAR" -files stream.py -input "$OUTPUT-stage" -output "$OUTPUT" \
  -mapper "cat" -reducer "python3 stream.py total"
```
</details>
