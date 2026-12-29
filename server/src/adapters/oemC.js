
function normalizeOEM_C(data) {
    return {
        source: "oem_c",

        vehicle_id: data.vehicle.id,
        seq: data.metadata.sequence,

        event_time: new Date(data.metadata.timestamp).toISOString(),

        speed_kmh: data.telemetry.speed,
        engine_temp_c: data.telemetry.temperature,

        fuel_pct: data.telemetry.fuel,
        battery_v: data.telemetry.battery_mv / 1000,

        lat: data.location.latitude,
        lon: data.location.longitude
    };
}

module.exports = normalizeOEM_C;
