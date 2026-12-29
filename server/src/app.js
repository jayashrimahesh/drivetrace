
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");

const telemetryRoutes = require("./routes/telemetry");
const vehiclesRoutes = require("./routes/vehicles");
const vehicleStateRoutes = require("./routes/vehicleState");
const vehicleEventsRoutes = require("./routes/vehicleEvents");
const alertsRoutes = require("./routes/alerts");
const qualityRoutes = require("./routes/quality");
const gapsRoutes = require("./routes/gaps");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/v1", vehicleStateRoutes);
app.use("/api/v1", vehicleEventsRoutes);
app.use("/api/v1", alertsRoutes);
app.use("/api/v1", qualityRoutes);
app.use("/api/v1", gapsRoutes);
app.get("/", (req, res) => {
    res.json({
        message: "DriveTrace API is running!"
    });
});

app.get("/api/v1/health", async (req, res) => {
    try {

        const result = await pool.query("SELECT NOW()");

        res.json({
            status: "OK",
            database: "Connected",
            serverTime: result.rows[0].now
        });

    } catch (error) {

        res.status(500).json({
            status: "ERROR",
            message: error.message
        });
    }
});

app.use("/api/v1", telemetryRoutes);
app.use("/api/v1", vehiclesRoutes);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`DriveTrace server running on port ${PORT}`);
    });
}

module.exports = app;