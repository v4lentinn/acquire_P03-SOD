const { fetchKunna } = require("../services/kunnaService");
const TrainingData = require("../models/TrainingData");

// Lógica de fechas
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
        
        const values = rawData.values || [];
        if (values.length < 3) {
            return res.status(400).json({ error: "No hay suficientes datos en Kunna para generar features" });
        }

        const last3Values = values.slice(0, 3).map(v => v[2]);
        const last3Dates = values.slice(0, 3).map(v => v[0]); 

        const f_hora = 23;
        const f_diaSemana = targetDate.getDay();
        const f_mes = targetDate.getMonth() + 1;
        const f_diaMes = targetDate.getDate();

        // Array final de 7 features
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