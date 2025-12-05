const { fetchKunna } = require("../services/kunnaService");
const TrainingData = require("../models/TrainingData"); // Importamos el modelo

// Lógica de fechas (la misma de antes)
function calculateWindows() {
    const now = new Date();
    const hour = now.getHours();
    
    let targetDate = new Date(now);
    if (hour >= 23) {
        targetDate.setDate(targetDate.getDate() + 1);
    }
    targetDate.setHours(0, 0, 0, 0); // Target es medianoche (inicio del día)

    const timeEnd = new Date(targetDate);
    timeEnd.setDate(timeEnd.getDate() - 1); // Ayer
    
    const timeStart = new Date(timeEnd);
    timeStart.setDate(timeStart.getDate() - 3); // 3 días atrás

    return { targetDate, timeStart, timeEnd };
}

async function acquire(req, res) {
    try {
        console.log(`[ACQUIRE] Iniciando recolección...`);
        
        // 1. Calcular fechas
        const { targetDate, timeStart, timeEnd } = calculateWindows();

        // 2. Pedir datos a Kunna
        const rawData = await fetchKunna(timeStart, timeEnd);
        
        // Validación básica: Necesitamos al menos 3 datos para las features t, t-1, t-2
        const values = rawData.values || [];
        if (values.length < 3) {
            return res.status(400).json({ error: "No hay suficientes datos en Kunna para generar features" });
        }

        // 3. CONSTRUCCIÓN DE FEATURES (Según MLP.pdf)
        // Tomamos los últimos 3 valores recibidos (asumiendo orden cronológico)
        // Ojo: Kunna suele devolver DESC (el 0 es el más reciente). 
        // Vamos a coger los 3 primeros del array (los más recientes).
        const last3Values = values.slice(0, 3).map(v => v[2]); // v[2] es el valor de consumo
        const last3Dates = values.slice(0, 3).map(v => v[0]);  // v[0] es la fecha

        // Features de calendario basadas en el targetDate
        // OJO: targetDate es medianoche local.
        const f_hora = 23; // Siempre predecimos para el final del día o una hora fija según tu ejemplo (usamos 23 por el ejemplo)
        const f_diaSemana = targetDate.getDay(); // 0-6
        const f_mes = targetDate.getMonth() + 1; // 1-12
        const f_diaMes = targetDate.getDate();   // 1-31

        // Array final de 7 features: [t, t-1, t-2, hora, diaSemana, mes, diaMes]
        const features = [
            ...last3Values, // Los 3 consumos
            f_hora,
            f_diaSemana,
            f_mes,
            f_diaMes
        ];

        // 4. GUARDAR EN MONGODB
        const newData = new TrainingData({
            targetDate: targetDate,
            features: features,
            featureCount: 7,
            dailyValues: last3Values,
            daysUsed: last3Dates,
            kunnaMeta: {
                alias: process.env.KUNNA_ALIAS || "6339651",
                name: "1d"
            },
            fetchMeta: {
                timeStart,
                timeEnd
            }
        });

        const savedDoc = await newData.save();
        console.log(`[ACQUIRE] Datos guardados con ID: ${savedDoc._id}`);

        res.json({
            status: "ok",
            dataId: savedDoc._id,
            features: features,
            targetDate: targetDate
        });

    } catch (error) {
        console.error("[ACQUIRE] Error:", error.message);
        res.status(500).json({ error: error.message });
    }
}

module.exports = { acquire };