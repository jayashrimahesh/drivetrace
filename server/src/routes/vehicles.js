
const express = require("express");
const router = express.Router();

const pool = require("../db");

// Get all vehicles and their latest readings
router.get("/vehicles", async (req, res) => {

    try {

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
             ORDER BY source, vehicle_id`
        );

        res.status(200).json({
            total_vehicles: result.rows.length,
            vehicles: result.rows
        });

    } catch (error) {

        console.error("Vehicle listing error:", error);

        res.status(500).json({
            message: "Failed to retrieve vehicles"
        });
    }
});

module.exports = router;
