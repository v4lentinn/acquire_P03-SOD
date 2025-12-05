// services/kunnaService.js

// Leemos las variables del entorno (o usamos las de fallback por si acaso)
const KUNNA_URL = process.env.KUNNA_URL;
const ALIAS = process.env.KUNNA_ALIAS || "6339651";

/**
 * Llama a Kunna con un rango [timeStart, timeEnd]
 * y devuelve el objeto { columns, values }.
 */
async function fetchKunna(timeStart, timeEnd) {
  // Comprobación de seguridad
  if (!KUNNA_URL) {
      throw new Error("KUNNA_URL no está definida en el .env");
  }

  const headers = {
    "Content-Type": "application/json"
  };

  const body = {
    time_start: timeStart.toISOString(),
    time_end: timeEnd.toISOString(),
    filters: [
      { filter: "name", values: ["1d"] },
      { filter: "alias", values: [ALIAS] }
    ],
    limit: 100,
    count: false,
    order: "DESC"
  };

  const response = await fetch(KUNNA_URL, {
    method: "POST",
    headers: headers,
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`KUNNA_BAD_STATUS:${response.status}`);
  }

  const json = await response.json();
  const result = json.result;

  if (!result || !Array.isArray(result.columns) || !Array.isArray(result.values)) {
    throw new Error("KUNNA_INVALID_RESULT");
  }

  return result; // { columns, values }
}

// ¡No olvides exportar la función para que el controlador la pueda usar!
module.exports = { fetchKunna };