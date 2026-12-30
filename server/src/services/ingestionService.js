
const pool = require("../db");

const normalizeOEM_A = require("../adapters/oemA");
const normalizeOEM_B = require("../adapters/oemB");
const normalizeOEM_C = require("../adapters/oemC");

const validateTelemetry = require("./validator");

// Select the correct adapter
const adapters = {
    oem_a: normalizeOEM_A,
    oem_b: normalizeOEM_B,
    oem_c: normalizeOEM_C
};

async function ingestTelemetry(source, payload) {

    // 1. Identify manufacturer
    const adapter = adapters[source];

    if (!adapter) {
        return {
            status: 404,
            message: "Unknown vehicle manufacturer"
        };
    }

    // 2. Normalize incoming data
    let data;

    try {
        data = adapter(payload);
    } catch (error) {
        return {
            status: 422,
            message: "Could not normalize telemetry data"
        };
    }

    // 3. Validate normalized data
    const validation = validateTelemetry(data);

    if (!validation.valid) {
        await pool.query(
            `INSERT INTO rejected_events
             (source, vehicle_id, payload, reason)
             VALUES ($1, $2, $3, $4)`,
            [
                source,
                data.vehicle_id || null,
                JSON.stringify(payload),
                validation.reason
            ]
        );

        return {
            status: 422,
            message: "Invalid telemetry data",
            reason: validation.reason
        };
    }

    // 4. Calculate event timing information
    const eventTime = new Date(data.event_time).getTime();
    const receivedTime = Date.now();

    const isLate =
        receivedTime - eventTime > 60 * 1000;

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 5. Lock this vehicle's ingestion transaction.
        // This also works when vehicle_state has no row yet.
        const lockKey = JSON.stringify([
            source,
            data.vehicle_id
        ]);

        await client.query(
            `SELECT pg_advisory_xact_lock(
                hashtextextended($1, 0)
            )`,
            [lockKey]
        );

        // 6. Check latest vehicle state
        const stateResult = await client.query(
            `SELECT last_event_time
             FROM vehicle_state
             WHERE source = $1
             AND vehicle_id = $2
             FOR UPDATE`,
            [source, data.vehicle_id]
        );

        let isOutOfOrder = false;

        if (stateResult.rows.length > 0) {
            const latestTime = new Date(
                stateResult.rows[0].last_event_time
            ).getTime();

            isOutOfOrder = eventTime < latestTime;
        }

        // 7. Store event and prevent duplicates
        const insertResult = await client.query(
            `INSERT INTO events (
                source,
                vehicle_id,
                seq,
                event_time,
                speed_kmh,
                engine_temp_c,
                fuel_pct,
                battery_v,
                lat,
                lon,
                is_late,
                is_out_of_order
            )
            VALUES (
                $1, $2, $3, $4, $5,
                $6, $7, $8, $9, $10, $11, $12
            )
            ON CONFLICT (source, vehicle_id, seq)
            DO NOTHING
            RETURNING id`,
            [
                source,
                data.vehicle_id,
                data.seq,
                data.event_time,
                data.speed_kmh ?? null,
                data.engine_temp_c ?? null,
                data.fuel_pct ?? null,
                data.battery_v ?? null,
                data.lat ?? null,
                data.lon ?? null,
                isLate,
                isOutOfOrder
            ]
        );

        // 8. Handle duplicate event
        if (insertResult.rows.length === 0) {

            await client.query(
                `INSERT INTO ingest_stats
                 (source, duplicates_count)
                 VALUES ($1, 1)
                 ON CONFLICT (source)
                 DO UPDATE SET
                 duplicates_count =
                 ingest_stats.duplicates_count + 1`,
                [source]
            );

            await client.query("COMMIT");

            return {
                status: 200,
                message: "Duplicate event ignored"
            };
        }

        const eventId = insertResult.rows[0].id;

        // 9. Update latest vehicle state
        // Older events cannot overwrite newer state.
        await client.query(
            `INSERT INTO vehicle_state (
                source,
                vehicle_id,
                last_event_time,
                speed_kmh,
                engine_temp_c,
                fuel_pct,
                battery_v,
                lat,
                lon
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)

            ON CONFLICT (source, vehicle_id)
            DO UPDATE SET
                last_event_time = EXCLUDED.last_event_time,
                speed_kmh = COALESCE(
                    EXCLUDED.speed_kmh,
                    vehicle_state.speed_kmh
                ),
                engine_temp_c = COALESCE(
                    EXCLUDED.engine_temp_c,
                    vehicle_state.engine_temp_c
                ),
                fuel_pct = COALESCE(
                    EXCLUDED.fuel_pct,
                    vehicle_state.fuel_pct
                ),
                battery_v = COALESCE(
                    EXCLUDED.battery_v,
                    vehicle_state.battery_v
                ),
                lat = COALESCE(
                    EXCLUDED.lat,
                    vehicle_state.lat
                ),
                lon = COALESCE(
                    EXCLUDED.lon,
                    vehicle_state.lon
                )

            WHERE EXCLUDED.last_event_time >
                  vehicle_state.last_event_time`,
            [
                source,
                data.vehicle_id,
                data.event_time,
                data.speed_kmh ?? null,
                data.engine_temp_c ?? null,
                data.fuel_pct ?? null,
                data.battery_v ?? null,
                data.lat ?? null,
                data.lon ?? null
            ]
        );

        // 10. Generate overheating alert
        if (
            data.engine_temp_c !== null &&
            data.engine_temp_c !== undefined &&
            data.engine_temp_c > 110
        ) {
            await client.query(
                `INSERT INTO alerts (event_id, type, detail)
                 VALUES ($1, $2, $3)
                 ON CONFLICT (event_id, type) DO NOTHING`,
                [
                    eventId,
                    "overheating",
                    `Engine temperature is ${data.engine_temp_c}°C`
                ]
            );
        }

        // 11. Generate low battery alert
        if (
            data.battery_v !== null &&
            data.battery_v !== undefined &&
            data.battery_v < 11.8
        ) {
            await client.query(
                `INSERT INTO alerts (event_id, type, detail)
                 VALUES ($1, $2, $3)
                 ON CONFLICT (event_id, type) DO NOTHING`,
                [
                    eventId,
                    "low_battery",
                    `Battery voltage is ${data.battery_v}V`
                ]
            );
        }

        // 12. Detect sudden speed jumps
        if (
            data.speed_kmh !== null &&
            data.speed_kmh !== undefined
        ) {
            const previousResult = await client.query(
                `SELECT speed_kmh, event_time
                 FROM events
                 WHERE source = $1
                   AND vehicle_id = $2
                   AND id != $3
                   AND event_time < $4
                   AND speed_kmh IS NOT NULL
                 ORDER BY event_time DESC
                 LIMIT 1`,
                [
                    source,
                    data.vehicle_id,
                    eventId,
                    data.event_time
                ]
            );

            if (previousResult.rows.length > 0) {
                const previous = previousResult.rows[0];

                const timeDifference =
                    eventTime -
                    new Date(previous.event_time).getTime();

                const speedDifference = Math.abs(
                    Number(data.speed_kmh) -
                    Number(previous.speed_kmh)
                );

                if (
                    timeDifference > 0 &&
                    timeDifference <= 5000 &&
                    speedDifference > 60
                ) {
                    await client.query(
                        `INSERT INTO alerts (event_id, type, detail)
                         VALUES ($1, $2, $3)
                         ON CONFLICT (event_id, type) DO NOTHING`,
                        [
                            eventId,
                            "sudden_speed_jump",
                            `Speed changed by ${speedDifference.toFixed(2)} km/h within 5 seconds`
                        ]
                    );
                }
            }
        }

        // 13. Commit all database changes together
        await client.query("COMMIT");

        return {
            status: 201,
            message: "Telemetry stored successfully",
            event_id: eventId,
            is_late: isLate,
            is_out_of_order: isOutOfOrder
        };

    } catch (error) {

        await client.query("ROLLBACK");

        console.error("Ingestion error:", error);

        throw error;

    } finally {
        client.release();
    }
}

module.exports = ingestTelemetry;
