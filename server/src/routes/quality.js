
const express = require("express");
const router = express.Router();

const pool = require("../db");

// Get telemetry data quality statistics
router.get("/quality", async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT
                COUNT(*) AS total_events,

                COUNT(*) FILTER (
                    WHERE is_late = TRUE
                ) AS late_events,

                COUNT(*) FILTER (
                    WHERE is_out_of_order = TRUE
                ) AS out_of_order_events

             FROM events`
        );

        const rejectedResult = await pool.query(
            `SELECT COUNT(*) AS rejected_events
             FROM rejected_events`
        );

        const duplicateResult = await pool.query(
            `SELECT COALESCE(
                SUM(duplicates_count), 0
             ) AS duplicate_events
             FROM ingest_stats`
        );

        res.status(200).json({

            total_events: Number(
                result.rows[0].total_events
            ),

            late_events: Number(
                result.rows[0].late_events
            ),

            out_of_order_events: Number(
                result.rows[0].out_of_order_events
            ),

            rejected_events: Number(
                rejectedResult.rows[0].rejected_events
            ),

            duplicate_events: Number(
                duplicateResult.rows[0].duplicate_events
            )

        });

    } catch (error) {

        console.error("Quality statistics error:", error);

        res.status(500).json({
            message: "Failed to retrieve quality statistics"
        });
    }
});

module.exports = router;
