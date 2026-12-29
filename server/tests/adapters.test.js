
const normalizeOEM_A = require("../src/adapters/oemA");
const normalizeOEM_B = require("../src/adapters/oemB");
const normalizeOEM_C = require("../src/adapters/oemC");

describe("DriveTrace OEM Adapter Tests", () => {

    test("OEM A should correctly map telemetry fields", () => {

        const input = {
            vehicleId: "CAR101",
            sequence: 1,
            timestamp: "2026-12-29T10:00:00.000Z",
            speed: 80,
            engineTemperature: 90,
            fuelLevel: 60,
            batteryVoltage: 12.5,
            latitude: 13.0827,
            longitude: 80.2707
        };

        const result = normalizeOEM_A(input);

        expect(result.source).toBe("oem_a");
        expect(result.vehicle_id).toBe("CAR101");
        expect(result.speed_kmh).toBe(80);
        expect(result.engine_temp_c).toBe(90);
        expect(result.battery_v).toBe(12.5);
    });


    test("OEM B should convert mph to km/h and Fahrenheit to Celsius", () => {

        const input = {
            vehicle_code: "CAR202",
            message_number: 2,
            event_timestamp: 1798538400,
            speed_mph: 60,
            engine_temp_f: 212,
            fuel_remaining: 70,
            battery_voltage: 12.5,
            gps_lat: 13.0827,
            gps_lon: 80.2707
        };

        const result = normalizeOEM_B(input);

        expect(result.source).toBe("oem_b");
        expect(result.vehicle_id).toBe("CAR202");
        expect(result.speed_kmh).toBeCloseTo(96.56064);
        expect(result.engine_temp_c).toBeCloseTo(100);
        expect(result.battery_v).toBe(12.5);
    });


    test("OEM C should convert millivolts to volts and map nested fields", () => {

        const input = {
            vehicle: {
                id: "CAR303"
            },

            metadata: {
                sequence: 3,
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

        const result = normalizeOEM_C(input);

        expect(result.source).toBe("oem_c");
        expect(result.vehicle_id).toBe("CAR303");
        expect(result.speed_kmh).toBe(100);
        expect(result.engine_temp_c).toBe(90);
        expect(result.battery_v).toBe(12.5);
        expect(result.lat).toBe(13.0827);
        expect(result.lon).toBe(80.2707);
    });

});
