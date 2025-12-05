const { Schema, model } = require('mongoose');

const TrainingDataSchema = Schema({
    targetDate: { type: Date, required: true },
    
    // Los inputs para la IA (consumos pasados + fecha)
    features: { type: [Number], required: true }, 
    featureCount: { type: Number, default: 7 },
    
    // Metadatos de auditoría
    scalerVersion: { type: String, default: "v1" },
    createdAt: { type: Date, default: Date.now },
    
    // Guardamos los datos crudos por si acaso
    dailyValues: [Number], // Los 3 consumos que vinieron de Kunna
    daysUsed: [String],    // Las fechas de esos consumos
    
    kunnaMeta: {
        alias: String,
        name: String
    },
    
    fetchMeta: {
        timeStart: Date,
        timeEnd: Date,
        source: { type: String, default: "acquire" }
    }
});

module.exports = model('TrainingData', TrainingDataSchema);