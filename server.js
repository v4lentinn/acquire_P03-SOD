// acquire/server.js
require("dotenv").config();
const express = require("express");
const { dbConnection } = require("./config/db");
const acquireRoutes = require("./routes/acquireRoutes");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Rutas
app.use("/", acquireRoutes);

// Arrancar
app.listen(PORT, async () => {
    console.log(`[ACQUIRE] Servicio escuchando en puerto ${PORT}`);
    await dbConnection();
});