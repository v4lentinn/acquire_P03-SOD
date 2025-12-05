// acquire/routes/acquireRoutes.js
const express = require("express");
const router = express.Router();
const { acquire } = require("../controllers/acquireController");

// Endpoint de salud
router.get("/health", (req, res) => res.json({ status: "ok", service: "acquire" }));

// Endpoint de adquisición (Según contrato)
// Si tu amigo usa GET, cámbialo a get. Si es para disparar la carga, POST es mejor.
// Pero respetemos el nombre "/data".
router.post("/data", acquire); 

module.exports = router;