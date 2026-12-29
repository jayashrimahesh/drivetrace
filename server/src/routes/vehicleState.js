
const express = require("express");
const router = express.Router();

const pool = require("../db");

// Get the latest state of one vehicle
router.get("/vehicles/:source/:id/state", async (req, res) => {

    try {

        const source = req.params.source.toLowerCase();
        const vehicleId = req.params.id;

        const result = await pool.query(
            `SELECT
                source,
                vehicle_id,
                last_event_time,
                speed_kmh,
                engine_temp_c,
                fuel_pct,
                battery_v,
                lat,
                lon
             FROM vehicle_state
             WHERE source = $1
             AND vehicle_id = $2`,
            [source, vehicleId]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        res.status(200).json({
            vehicle: result.rows[0]
        });

    } catch (error) {

        console.error("Vehicle state error:", error);

        res.status(500).json({
            message: "Failed to retrieve vehicle state"
        });
    }
});

module.exports = router;
