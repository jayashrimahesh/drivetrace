
function validateTelemetry(data) {

    // Check required fields
    if (!data.source) {
        return { valid: false, reason: "Missing source" };
    }

    if (!data.vehicle_id) {
        return { valid: false, reason: "Missing vehicle ID" };
    }

    if (!Number.isInteger(data.seq) || data.seq < 1) {
        return { valid: false, reason: "Invalid sequence number" };
    }

    if (!data.event_time || isNaN(Date.parse(data.event_time))) {
        return { valid: false, reason: "Invalid event timestamp" };
    }

    // Reject timestamps more than 5 minutes in the future
    const eventTime = new Date(data.event_time).getTime();
    const currentTime = Date.now();

    if (eventTime > currentTime + 5 * 60 * 1000) {
        return { valid: false, reason: "Timestamp is too far in the future" };
    }

    // Validate speed
    if (
        data.speed_kmh !== null &&
        data.speed_kmh !== undefined &&
        (!Number.isFinite(data.speed_kmh) ||
            data.speed_kmh < 0 ||
            data.speed_kmh > 250)
    ) {
        return { valid: false, reason: "Speed must be between 0 and 250 km/h" };
    }

    // Validate engine temperature
    if (
        data.engine_temp_c !== null &&
        data.engine_temp_c !== undefined &&
        (!Number.isFinite(data.engine_temp_c) ||
            data.engine_temp_c < -40 ||
            data.engine_temp_c > 150)
    ) {
        return { valid: false, reason: "Engine temperature must be between -40 and 150 Celsius" };
    }

    // Validate fuel percentage
    if (
        data.fuel_pct !== null &&
        data.fuel_pct !== undefined &&
        (!Number.isFinite(data.fuel_pct) ||
            data.fuel_pct < 0 ||
            data.fuel_pct > 100)
    ) {
        return { valid: false, reason: "Fuel must be between 0 and 100 percent" };
    }

    // Validate battery voltage
    if (
        data.battery_v !== null &&
        data.battery_v !== undefined &&
        (!Number.isFinite(data.battery_v) ||
            data.battery_v < 6 ||
            data.battery_v > 18)
    ) {
        return { valid: false, reason: "Battery voltage must be between 6 and 18 volts" };
    }

    // Validate GPS coordinates
    if (
        data.lat !== null &&
        data.lat !== undefined &&
        (!Number.isFinite(data.lat) || data.lat < -90 || data.lat > 90)
    ) {
        return { valid: false, reason: "Invalid latitude" };
    }

    if (
        data.lon !== null &&
        data.lon !== undefined &&
        (!Number.isFinite(data.lon) || data.lon < -180 || data.lon > 180)
    ) {
        return { valid: false, reason: "Invalid longitude" };
    }

    return {
        valid: true,
        reason: null
    };
}

module.exports = validateTelemetry;
