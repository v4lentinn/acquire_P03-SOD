const express = require("express");
const router = express.Router();
const { acquire } = require("../controllers/acquireController");

router.get("/health", (req, res) => res.json({ status: "ok", service: "acquire" }));

router.post("/data", acquire); 

module.exports = router;