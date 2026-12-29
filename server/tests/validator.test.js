
const validateTelemetry = require("../src/services/validator");

describe("DriveTrace Telemetry Validator", () => {

    const validData = {
        source: "oem_a",
        vehicle_id: "CAR101",
        seq: 1,
        event_time: new Date().toISOString(),
        speed_kmh: 80,
        engine_temp_c: 90,
        fuel_pct: 60,
        battery_v: 12.5,
        lat: 13.0827,
        lon: 80.2707
    };

    test("Should accept valid telemetry data", () => {
        const result = validateTelemetry(validData);

        expect(result.valid).toBe(true);
        expect(result.reason).toBe(null);
    });

    test("Should reject invalid speed", () => {
        const data = {
            ...validData,
            speed_kmh: -5
        };

        const result = validateTelemetry(data);

        expect(result.valid).toBe(false);
        expect(result.reason).toBe("Speed must be between 0 and 250 km/h");
    });

    test("Should reject invalid engine temperature", () => {
        const data = {
            ...validData,
            engine_temp_c: 200
        };

        const result = validateTelemetry(data);

        expect(result.valid).toBe(false);
    });

    test("Should reject invalid fuel percentage", () => {
        const data = {
            ...validData,
            fuel_pct: 120
        };

        const result = validateTelemetry(data);

        expect(result.valid).toBe(false);
    });

    test("Should reject invalid battery voltage", () => {
        const data = {
            ...validData,
            battery_v: 25
        };

        const result = validateTelemetry(data);

        expect(result.valid).toBe(false);
    });

    test("Should reject invalid timestamp", () => {
        const data = {
            ...validData,
            event_time: "invalid-date"
        };

        const result = validateTelemetry(data);

        expect(result.valid).toBe(false);
        expect(result.reason).toBe("Invalid event timestamp");
    });

});
