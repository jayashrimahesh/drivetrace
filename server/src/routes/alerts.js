
const express = require("express");
const router = express.Router();

const pool = require("../db");

// Get all generated alerts
router.get("/alerts", async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT
                a.id,
                a.event_id,
                a.type,
                a.detail,
                a.created_at,
                e.source,
                e.vehicle_id,
                e.seq,
                e.event_time
             FROM alerts a
             JOIN events e
             ON a.event_id = e.id
             ORDER BY a.created_at DESC`
        );

        res.status(200).json({
            total_alerts: result.rows.length,
            alerts: result.rows
        });

    } catch (error) {

        console.error("Alerts retrieval error:", error);

        res.status(500).json({
            message: "Failed to retrieve alerts"
        });
    }
});

module.exports = router;
