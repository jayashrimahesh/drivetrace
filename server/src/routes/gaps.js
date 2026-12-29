
const express = require("express");
const router = express.Router();
const pool = require("../db");

// Detect missing sequence numbers for a vehicle
router.get("/vehicles/:source/:id/gaps", async (req, res) => {
    try {
        const source = req.params.source.toLowerCase();
        const vehicleId = req.params.id;

        const result = await pool.query(
            `SELECT
                seq,
                LAG(seq) OVER (ORDER BY seq) AS previous_seq
             FROM events
             WHERE source = $1
             AND vehicle_id = $2
             ORDER BY seq`,
            [source, vehicleId]
        );

        const gaps = [];

        for (let i = 1; i < result.rows.length; i++) {
            const previousSeq = Number(result.rows[i].previous_seq);
            const currentSeq = Number(result.rows[i].seq);

            if (currentSeq > previousSeq + 1) {
                gaps.push({
                    missing_from: previousSeq + 1,
                    missing_to: currentSeq - 1,
                    missing_count: currentSeq - previousSeq - 1
                });
            }
        }

        const totalMissing = gaps.reduce(
            (sum, gap) => sum + gap.missing_count,
            0
        );

        res.status(200).json({
            source: source,
            vehicle_id: vehicleId,
            total_gaps: gaps.length,
            total_missing_events: totalMissing,
            gaps: gaps
        });

    } catch (error) {
        console.error("Sequence gap detection error:", error);

        res.status(500).json({
            message: "Failed to detect sequence gaps"
        });
    }
});

module.exports = router;
