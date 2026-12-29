
function normalizeOEM_A(data) {
    return {
        source: "oem_a",
        vehicle_id: data.vehicleId,
        seq: data.sequence,
        event_time: data.timestamp,

        speed_kmh: data.speed,
        engine_temp_c: data.engineTemperature,
        fuel_pct: data.fuelLevel,
        battery_v: data.batteryVoltage,

        lat: data.latitude,
        lon: data.longitude
    };
}

module.exports = normalizeOEM_A;
