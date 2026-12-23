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
