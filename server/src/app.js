
const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

const PORT = process.env.PORT || 5000;

// Import all API routes
const telemetryRoutes = require("./routes/telemetry");
const vehiclesRoutes = require("./routes/vehicles");
const vehicleStateRoutes = require("./routes/vehicleState");
const vehicleEventsRoutes = require("./routes/vehicleEvents");
const alertsRoutes = require("./routes/alerts");
const qualityRoutes = require("./routes/quality");
const gapsRoutes = require("./routes/gaps");

// Middleware
app.use(cors());
app.use(express.json());

// Root route
app.get("/", (req, res) => {
    res.json({
        message: "DriveTrace API is running!",
        version: "2.0"
    });
});

// Health check
app.get("/api/v1/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.status(200).json({
            status: "OK",
            database: "Connected",
            serverTime: new Date().toISOString()
        });
    } catch (error) {
        console.error("Health check failed:", error.message);

        res.status(500).json({
            status: "ERROR",
            database: "Disconnected"
        });
    }
});

// API routes
app.use("/api/v1", telemetryRoutes);
app.use("/api/v1", vehiclesRoutes);
app.use("/api/v1", vehicleStateRoutes);
app.use("/api/v1", vehicleEventsRoutes);
app.use("/api/v1", alertsRoutes);
app.use("/api/v1", qualityRoutes);
app.use("/api/v1", gapsRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: "Route not found",
        path: req.originalUrl
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Server error:", err);

    res.status(500).json({
        error: "Internal server error"
    });
});

// Start server
if (require.main === module) {
    app.listen(PORT, "0.0.0.0", () => {
        console.log("----------------------------------");
        console.log("DriveTrace API Server Started");
        console.log(`Port: ${PORT}`);
        console.log(`API: http://localhost:${PORT}/api/v1`);
        console.log(`Health: http://localhost:${PORT}/api/v1/health`);
        console.log("----------------------------------");
    });
}

module.exports = app;
