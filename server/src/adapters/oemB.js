
function normalizeOEM_B(data) {
    return {
        source: "oem_b",
        vehicle_id: data.vehicle_code,
        seq: data.message_number,

        event_time: new Date(data.event_timestamp * 1000).toISOString(),

        speed_kmh: data.speed_mph * 1.609344,
        engine_temp_c: (data.engine_temp_f - 32) * 5 / 9,

        fuel_pct: data.fuel_remaining,
        battery_v: data.battery_voltage,

        lat: data.gps_lat,
        lon: data.gps_lon
    };
}

module.exports = normalizeOEM_B;
