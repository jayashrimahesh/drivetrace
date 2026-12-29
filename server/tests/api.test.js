
const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db");

describe("DriveTrace API Tests", () => {

    test("Health API should return status 200", async () => {

        const response = await request(app)
            .get("/api/v1/health");

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("OK");
        expect(response.body.database).toBe("Connected");
    });


    test("Vehicles API should return status 200", async () => {

        const response = await request(app)
            .get("/api/v1/vehicles");

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty("total_vehicles");
        expect(response.body).toHaveProperty("vehicles");
        expect(Array.isArray(response.body.vehicles)).toBe(true);
    });


    test("Unknown vehicle should return status 404", async () => {

        const response = await request(app)
            .get("/api/v1/vehicles/oem_a/UNKNOWN_CAR/state");

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("Vehicle not found");
    });


    test("Invalid telemetry should return status 422", async () => {

        const response = await request(app)
            .post("/api/v1/ingest/oem_a")
            .send({
                vehicleId: "CAR_TEST",
                sequence: 1,
                timestamp: new Date().toISOString(),
                speed: -10,
                engineTemperature: 90,
                fuelLevel: 60,
                batteryVoltage: 12.5,
                latitude: 13.0827,
                longitude: 80.2707
            });

        expect(response.status).toBe(422);
        expect(response.body.message).toBe("Invalid telemetry data");
        expect(response.body.reason).toBe(
            "Speed must be between 0 and 250 km/h"
        );
    });

});

afterAll(async () => {
    await pool.end();
});
