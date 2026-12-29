
const express = require("express");
const router = express.Router();

const ingestTelemetry = require("../services/ingestionService");

// Receive telemetry from a manufacturer
router.post("/ingest/:source", async (req, res) => {
    try {
        const source = req.params.source.toLowerCase();

        const result = await ingestTelemetry(
            source,
            req.body
        );

        res.status(result.status).json(result);

    } catch (error) {
        console.error("Telemetry route error:", error);

        res.status(500).json({
            message: "Internal server error while processing telemetry"
        });
    }
});

module.exports = router;
