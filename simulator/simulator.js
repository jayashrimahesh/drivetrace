
const API_URL = "http://localhost:5000/api/v1/ingest";

const vehicles = [
    {
        source: "oem_a",
        id: "A_CAR_101",
        sequence: 1,
        speed: 45,
        temperature: 85,
        fuel: 80,
        battery: 12.6,
        lat: 12.9716,
        lon: 80.0440
    },
    {
        source: "oem_a",
        id: "A_CAR_102",
        sequence: 1,
        speed: 65,
        temperature: 90,
        fuel: 65,
        battery: 12.4,
        lat: 12.9720,
        lon: 80.0450
    },
    {
        source: "oem_b",
        id: "B_CAR_201",
        sequence: 1,
        speed: 55,
        temperature: 88,
        fuel: 70,
        battery: 12.5,
        lat: 12.9730,
        lon: 80.0460
    },
    {
        source: "oem_b",
        id: "B_CAR_202",
        sequence: 1,
        speed: 75,
        temperature: 95,
        fuel: 55,
        battery: 12.3,
        lat: 12.9740,
        lon: 80.0470
    },
    {
        source: "oem_c",
        id: "C_CAR_301",
        sequence: 1,
        speed: 40,
        temperature: 82,
        fuel: 90,
        battery: 12.7,
        lat: 12.9750,
        lon: 80.0480
    },
    {
        source: "oem_c",
        id: "C_CAR_302",
        sequence: 1,
        speed: 60,
        temperature: 92,
        fuel: 60,
        battery: 12.2,
        lat: 12.9760,
        lon: 80.0490
    }
];

function vary(value, amount) {
    return Number((value + (Math.random() * amount * 2 - amount)).toFixed(2));
}

function createPayload(vehicle) {
    vehicle.speed = Math.max(0, Math.min(180, vary(vehicle.speed, 8)));
    vehicle.temperature = Math.max(60, Math.min(125, vary(vehicle.temperature, 2)));
    vehicle.fuel = Math.max(0, Math.min(100, vehicle.fuel - Math.random() * 0.3));
    vehicle.battery = vary(vehicle.battery, 0.08);

    const now = new Date();

    if (vehicle.source === "oem_a") {
        return {
            vehicleId: vehicle.id,
            sequence: vehicle.sequence,
            timestamp: now.toISOString(),
            speed: vehicle.speed,
            engineTemperature: vehicle.temperature,
            fuelLevel: Number(vehicle.fuel.toFixed(2)),
            batteryVoltage: vehicle.battery,
            latitude: vehicle.lat,
            longitude: vehicle.lon
        };
    }

    if (vehicle.source === "oem_b") {
        return {
            vehicle_code: vehicle.id,
            message_number: vehicle.sequence,
            event_timestamp: Math.floor(now.getTime() / 1000),
            speed_mph: Number((vehicle.speed / 1.609344).toFixed(2)),
            engine_temp_f: Number((vehicle.temperature * 9 / 5 + 32).toFixed(2)),
            fuel_remaining: Number(vehicle.fuel.toFixed(2)),
            battery_voltage: vehicle.battery,
            gps_lat: vehicle.lat,
            gps_lon: vehicle.lon
        };
    }

    return {
        vehicle: {
            id: vehicle.id
        },
        metadata: {
            sequence: vehicle.sequence,
            timestamp: now.getTime()
        },
        telemetry: {
            speed: vehicle.speed,
            temperature: vehicle.temperature,
            fuel: Number(vehicle.fuel.toFixed(2)),
            battery_mv: Math.round(vehicle.battery * 1000)
        },
        location: {
            latitude: vehicle.lat,
            longitude: vehicle.lon
        }
    };
}

async function sendTelemetry(vehicle) {
    const payload = createPayload(vehicle);

    try {
        const response = await fetch(`${API_URL}/${vehicle.source}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        console.log(
            `[${vehicle.source}] ${vehicle.id} | Seq: ${vehicle.sequence} | HTTP ${response.status} |`,
            result
        );
    } catch (error) {
        console.error(
            `Failed to send ${vehicle.id}:`,
            error.message
        );
    }

    vehicle.sequence++;
}

async function runSimulation() {
    console.log("======================================");
    console.log(" DriveTrace Multi-OEM Simulator Started");
    console.log("======================================");

    for (const vehicle of vehicles) {
        await sendTelemetry(vehicle);
    }

    setInterval(async () => {
        for (const vehicle of vehicles) {
            await sendTelemetry(vehicle);
        }
    }, 5000);
}

runSimulation();
