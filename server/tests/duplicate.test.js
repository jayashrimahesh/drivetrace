
const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db");

describe("DriveTrace Duplicate Event Tests", () => {

    test("Should accept the first event and reject the duplicate", async () => {

        const telemetry = {
            vehicleId: "JEST_DUPLICATE_CAR_" + Date.now(),
            sequence: 1,
            timestamp: new Date().toISOString(),
            speed: 80,
            engineTemperature: 90,
            fuelLevel: 60,
            batteryVoltage: 12.5,
            latitude: 13.0827,
            longitude: 80.2707
        };

        // Send the first event
        const firstResponse = await request(app)
            .post("/api/v1/ingest/oem_a")
            .send(telemetry);

        // Send exactly the same event again
        const secondResponse = await request(app)
            .post("/api/v1/ingest/oem_a")
            .send(telemetry);

        // First event should be accepted
        expect(firstResponse.status).toBe(201);

        // Duplicate should be ignored
        expect(secondResponse.status).toBe(200);

    });

});

afterAll(async () => {
    await pool.end();
});
