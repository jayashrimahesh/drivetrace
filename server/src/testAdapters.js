
const normalizeOEM_A = require("./adapters/oemA");
const normalizeOEM_B = require("./adapters/oemB");
const normalizeOEM_C = require("./adapters/oemC");

// OEM A sample data
const oemAData = {
    vehicleId: "CAR101",
    sequence: 1,
    timestamp: "2026-12-29T10:00:00Z",
    speed: 80,
    engineTemperature: 95,
    fuelLevel: 70,
    batteryVoltage: 12.5,
    latitude: 13.0827,
    longitude: 80.2707
};

// OEM B sample data
const oemBData = {
    vehicle_code: "CAR201",
    message_number: 1,
    event_timestamp: 1798538400,
    speed_mph: 60,
    engine_temp_f: 212,
    fuel_remaining: 65,
    battery_voltage: 12.4,
    gps_lat: 13.0827,
    gps_lon: 80.2707
};

// OEM C sample data
const oemCData = {
    vehicle: {
        id: "CAR301"
    },
    metadata: {
        sequence: 1,
        timestamp: 1798538400000
    },
    telemetry: {
        speed: 100,
        temperature: 90,
        fuel: 80,
        battery_mv: 12500
    },
    location: {
        latitude: 13.0827,
        longitude: 80.2707
    }
};

// Normalize all three formats
const resultA = normalizeOEM_A(oemAData);
const resultB = normalizeOEM_B(oemBData);
const resultC = normalizeOEM_C(oemCData);

// Display results
console.log("\n========== OEM A ==========");
console.log(resultA);

console.log("\n========== OEM B ==========");
console.log(resultB);

console.log("\n========== OEM C ==========");
console.log(resultC);
