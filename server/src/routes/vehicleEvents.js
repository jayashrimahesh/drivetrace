
const express = require("express");
const router = express.Router();

const pool = require("../db");

// Get vehicle event history
router.get("/vehicles/:source/:id/events", async (req, res) => {

    try {

        const source = req.params.source.toLowerCase();
        const vehicleId = req.params.id;

        let limit = parseInt(req.query.limit, 10);

        if (isNaN(limit) || limit < 1) {
            limit = 100;
        }

        // Maximum 500 events per request
        limit = Math.min(limit, 500);

        const result = await pool.query(
            `SELECT
                id,
                source,
                vehicle_id,
                seq,
                event_time,
                received_at,
                speed_kmh,
                engine_temp_c,
                fuel_pct,
                battery_v,
                lat,
                lon,
                is_late,
                is_out_of_order
             FROM events
             WHERE source = $1
             AND vehicle_id = $2
             ORDER BY event_time DESC
             LIMIT $3`,
            [source, vehicleId, limit]
        );

        res.status(200).json({
            vehicle_id: vehicleId,
            total_events: result.rows.length,
            events: result.rows
        });

    } catch (error) {

        console.error("Vehicle events error:", error);

        res.status(500).json({
            message: "Failed to retrieve vehicle events"
        });
    }
});

module.exports = router;
