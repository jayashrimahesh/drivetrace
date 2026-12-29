
async function sendEvent(sequence, timestamp) {

    const payload = {
        vehicleId: "CAR101",
        sequence: sequence,
        timestamp: timestamp,
        speed: 70,
        engineTemperature: 90,
        fuelLevel: 60,
        batteryVoltage: 12.4,
        latitude: 13.0827,
        longitude: 80.2707
    };

    const response = await fetch(
        "http://localhost:5000/api/v1/ingest/oem_a",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        }
    );

    console.log(await response.json());
}

async function testBoth() {

    const now = new Date();

    console.log("Sending fresh event...");
    await sendEvent(8, now.toISOString());

    const oldTime = new Date(
        now.getTime() - 10 * 60 * 1000
    );

    console.log("\nSending older event...");
    await sendEvent(9, oldTime.toISOString());
}

testBoth().catch(console.error);
