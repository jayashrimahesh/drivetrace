# DriveTrace
### Connected Vehicle Data Reliability and Intelligence Platform

DriveTrace is a backend-focused platform designed to ingest, normalize, validate, and manage connected vehicle telemetry from multiple simulated Original Equipment Manufacturer (OEM) data sources.

It provides a unified data processing pipeline that handles inconsistent telemetry formats, duplicate events, out-of-order data, and concurrent ingestion while maintaining reliable vehicle records and event history.

The platform demonstrates how connected vehicle systems can maintain data consistency and reliability when handling telemetry from heterogeneous sources.

## Key Features

- **Multi-Source Telemetry Ingestion:** Accepts vehicle telemetry from multiple simulated OEM data sources.
- **Data Normalization:** Converts different OEM-specific payload formats into a common data model using dedicated adapters.
- **Data Validation:** Validates incoming telemetry before processing and storage.
- **Duplicate Detection:** Identifies duplicate telemetry events to prevent redundant records.
- **Out-of-Order Event Handling:** Handles delayed and out-of-sequence telemetry while maintaining reliable vehicle state.
- **Concurrency Control:** Manages simultaneous ingestion requests to maintain data consistency.
- **Event History:** Stores and retrieves vehicle telemetry events for historical tracking.
- **Alert Management:** Generates and manages alerts based on processed vehicle events.
- **REST APIs:** Provides endpoints for telemetry ingestion, event history, vehicle information, and alerts.
- **Automated Testing:** Includes Jest test cases for validating critical backend functionality.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Testing | Jest |
| API Architecture | REST APIs |

## System Architecture

```text
       Simulated OEM Sources
          /    |    \
       OEM A  OEM B  OEM C
          \    |    /
           API Layer
               |
       Telemetry Ingestion
               |
       OEM Adapter Layer
               |
       Data Normalization
               |
       Data Validation
               |
     Reliability Processing
      /        |         \
 Duplicate  Event Order  Concurrency
 Detection  Handling     Control
      \        |         /
        PostgreSQL
               |
      Vehicle State & Events
               |
       REST API Endpoints
          /          \
    Event History    Alerts
               |
         React UI
```

## Project Structure

The project is organized into separate frontend and backend components.

```text
DriveTrace/
│
├── client/                 # React frontend
│
├── server/                 # Node.js backend
│   ├── adapters/           # OEM-specific adapters
│   ├── services/           # Telemetry processing logic
│   ├── routes/             # REST API routes
│   ├── tests/              # Jest test cases
│   ├── db.js               # Database connection
│   └── server.js           # Backend entry point
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd DriveTrace
```

### 2. Backend Setup

```bash
cd server
npm install
```

Configure your PostgreSQL database and create the required environment variables in a `.env` file.

### 3. Start the Backend

```bash
npm start
```

### 4. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend development server will provide the local URL in the terminal.

## Testing

DriveTrace uses Jest to test critical telemetry processing and reliability mechanisms.

Run the backend test suite:

```bash
cd server
npx jest --runInBand
```

The test suite covers functionality such as:

- Telemetry validation
- Duplicate event detection
- Event processing
- Data reliability mechanisms

## Core Engineering Concepts

DriveTrace explores practical backend engineering challenges in connected vehicle ecosystems:

1. **Data Consistency:** Maintaining reliable vehicle records across multiple incoming data sources.
2. **Event-Driven Processing:** Processing telemetry events and maintaining historical records.
3. **Database Reliability:** Using PostgreSQL for structured event storage and vehicle state management.
4. **Concurrency Management:** Preventing inconsistent updates during simultaneous requests.
5. **Scalable Architecture:** Separating OEM adapters and processing logic to support additional data sources.

## Future Enhancements

- Integration with real vehicle telemetry streams.
- Advanced anomaly detection for vehicle behaviour.
- Real-time monitoring and visualization.
- Predictive vehicle maintenance insights.
- Enhanced analytics for fleet management.

## Author

**M. Jayashri**

[GitHub](https://github.com/jayashrimahesh)

---

*DriveTrace — Building reliable data foundations for connected mobility.*
