
const validateTelemetry = require("./services/validator");

const testData = {
    source: "oem_a",
    vehicle_id: "CAR101",
    seq: 1,
    event_time: new Date().toISOString(),
    speed_kmh: 80,
    engine_temp_c: 95,
    fuel_pct: 70,
    battery_v: 12.5,
    lat: 13.0827,
    lon: 80.2707
};

console.log("VALID DATA:");
console.log(validateTelemetry(testData));

// Test invalid speed
const invalidData = {
    ...testData,
    speed_kmh: -5
};

console.log("\nINVALID DATA:");
console.log(validateTelemetry(invalidData));

// Test high but acceptable temperature
const hotData = {
    ...testData,
    engine_temp_c: 120
};

console.log("\nHIGH TEMPERATURE DATA:");
console.log(validateTelemetry(hotData));
