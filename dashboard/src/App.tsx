import { useEffect, useState } from 'react'
import axios from 'axios'
import HealthScoreCard from './components/HealthScoreCard'
import {
  Activity,
  AlertTriangle,
  Battery,
  CarFront,
  CheckCircle2,
  Clock3,
  Database,
  Fuel,
  Gauge,
  Radio,
  RefreshCw,
  Thermometer,
  TrendingUp,
  Zap,
} from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import './App.css'

const API = 'http://localhost:5000/api/v1'

interface Vehicle {
  source: string
  vehicle_id: string
  last_event_time: string
  speed_kmh: string | number | null
  engine_temp_c: string | number | null
  fuel_pct: string | number | null
  battery_v: string | number | null
}

interface Alert {
  id: string
  type: string
  detail: string
  created_at: string
  source: string
  vehicle_id: string
}

interface Quality {
  total_events: number
  late_events: number
  out_of_order_events: number
  rejected_events: number
  duplicate_events: number
}

interface TelemetryEvent {
  id: string
  event_time: string
  speed_kmh: string | number | null
  engine_temp_c: string | number | null
  fuel_pct: string | number | null
  battery_v: string | number | null
}

const emptyQuality: Quality = {
  total_events: 0,
  late_events: 0,
  out_of_order_events: 0,
  rejected_events: 0,
  duplicate_events: 0,
}

function numberValue(value: string | number | null | undefined) {
  const result = Number(value)
  return Number.isFinite(result) ? result : 0
}

function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [quality, setQuality] = useState<Quality>(emptyQuality)

  const [selectedVehicle, setSelectedVehicle] = useState('')
  const [events, setEvents] = useState<TelemetryEvent[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Convert backend quality response into dashboard fields.
  function normalizeQuality(data: any): Quality {
    return {
      total_events: Number(data.total_events ?? 0),
      late_events: Number(data.late_events ?? data.late ?? 0),
      out_of_order_events: Number(
        data.out_of_order_events ?? data.out_of_order ?? 0,
      ),
      rejected_events: Number(
        data.rejected_events ?? data.rejected ?? 0,
      ),
      duplicate_events: Number(
        data.duplicate_events ?? data.duplicates ?? 0,
      ),
    }
  }

  // Load dashboard information.
  async function loadDashboard() {
    try {
      const [vehicleResponse, alertResponse, qualityResponse] =
        await Promise.all([
          axios.get(`${API}/vehicles`),
          axios.get(`${API}/alerts`),
          axios.get(`${API}/quality`),
        ])

      const vehicleData: Vehicle[] = Array.isArray(vehicleResponse.data)
        ? vehicleResponse.data
        : vehicleResponse.data.vehicles || []

      const alertData: Alert[] = Array.isArray(alertResponse.data)
        ? alertResponse.data
        : alertResponse.data.alerts || []

      setVehicles(vehicleData)
      setAlerts(alertData)
      setQuality(normalizeQuality(qualityResponse.data))

      setLastUpdated(new Date())
      setError('')

      if (vehicleData.length > 0) {
        const currentExists = vehicleData.some(
          (vehicle) =>
            `${vehicle.source}/${vehicle.vehicle_id}` === selectedVehicle,
        )

        if (!currentExists) {
          setSelectedVehicle(
            `${vehicleData[0].source}/${vehicleData[0].vehicle_id}`,
          )
        }
      }
    } catch (err) {
      console.error('Dashboard API error:', err)

      setError(
        'Could not connect to DriveTrace backend. Check whether the server is running on port 5000.',
      )
    } finally {
      setLoading(false)
    }
  }

  // Load events for the selected vehicle.
  async function loadVehicleEvents(vehicleKey: string) {
    if (!vehicleKey) {
      setEvents([])
      return
    }

    try {
      const [source, ...idParts] = vehicleKey.split('/')
      const vehicleId = idParts.join('/')

      const response = await axios.get(
        `${API}/vehicles/${encodeURIComponent(source)}/${encodeURIComponent(vehicleId)}/events?limit=30`,
      )

      const data = response.data

      const eventList: TelemetryEvent[] = Array.isArray(data)
        ? data
        : data.events || []

      setEvents([...eventList].reverse())
    } catch (err) {
      console.error('Vehicle events error:', err)
      setEvents([])
    }
  }

  // Initial dashboard load and periodic refresh.
  useEffect(() => {
    loadDashboard()

    const timer = window.setInterval(() => {
      loadDashboard()
    }, 5000)

    return () => window.clearInterval(timer)
  }, [])

  // Refresh selected vehicle events.
  useEffect(() => {
    loadVehicleEvents(selectedVehicle)

    const timer = window.setInterval(() => {
      loadVehicleEvents(selectedVehicle)
    }, 5000)

    return () => window.clearInterval(timer)
  }, [selectedVehicle])

  const selected = vehicles.find(
    (vehicle) =>
      `${vehicle.source}/${vehicle.vehicle_id}` === selectedVehicle,
  )

  const averageSpeed =
    vehicles.length > 0
      ? vehicles.reduce(
          (total, vehicle) => total + numberValue(vehicle.speed_kmh),
          0,
        ) / vehicles.length
      : 0

  const activeAlerts = alerts.length

  const chartData = events.map((event) => ({
    time: new Date(event.event_time).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    speed: numberValue(event.speed_kmh),
    temperature: numberValue(event.engine_temp_c),
  }))

  function formatTime(value: string) {
    if (!value) return 'Not available'
    return new Date(value).toLocaleString()
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={25} />
          </div>

          <div>
            <h1>DriveTrace</h1>
            <span>VEHICLE INTELLIGENCE</span>
          </div>
        </div>

        <div className="side-label">MAIN MENU</div>

        <nav className="navigation">
          <a className="nav-item active" href="#overview">
            <Gauge size={19} />
            Overview
          </a>

          <a className="nav-item" href="#vehicles">
            <CarFront size={19} />
            Vehicles
          </a>

          <a className="nav-item" href="#analytics">
            <TrendingUp size={19} />
            Analytics
          </a>

          <a className="nav-item" href="#alerts">
            <AlertTriangle size={19} />
            Alerts
            {activeAlerts > 0 && (
              <span className="nav-count">{activeAlerts}</span>
            )}
          </a>

          <a className="nav-item" href="#quality">
            <Database size={19} />
            Data Quality
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-indicator">
            <span className={`status-dot ${error ? 'offline' : ''}`} />
            <div>
              <strong>Backend connection</strong>
              <small>{error ? 'Connection issue' : 'Monitoring API'}</small>
            </div>
          </div>

          <div className="sidebar-footer">
            DriveTrace 2.0 · Simulated Fleet
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Overview</div>
            <h2>Fleet Overview</h2>
          </div>

          <div className="topbar-right">
            <div className="live-status">
              <span className={`status-dot ${error ? 'offline' : ''}`} />
              {error ? 'CONNECTION ISSUE' : 'LIVE MONITORING'}
            </div>

            <button className="refresh-button" onClick={loadDashboard}>
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="welcome-row" id="overview">
          <div>
            <h2>Connected Vehicle Intelligence</h2>
            <p>
              Monitor telemetry, vehicle health and data reliability across
              multiple simulated OEM platforms.
            </p>
          </div>

          <div className="updated-label">
            <Clock3 size={15} />
            {lastUpdated
              ? `Updated ${lastUpdated.toLocaleTimeString()}`
              : 'Waiting for data'}
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span>Total Vehicles</span>
              <div className="stat-icon purple">
                <CarFront size={20} />
              </div>
            </div>
            <strong>{loading ? '—' : vehicles.length}</strong>
            <small>Registered vehicle states</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Telemetry Events</span>
              <div className="stat-icon blue">
                <Radio size={20} />
              </div>
            </div>
            <strong>{quality.total_events}</strong>
            <small>Events stored in database</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Average Speed</span>
              <div className="stat-icon cyan">
                <Gauge size={20} />
              </div>
            </div>
            <strong>
              {averageSpeed.toFixed(1)} <small>km/h</small>
            </strong>
            <small>Across latest vehicle readings</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Generated Alerts</span>
              <div className="stat-icon orange">
                <AlertTriangle size={20} />
              </div>
            </div>
            <strong>{activeAlerts}</strong>
            <small>Recorded alert events</small>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel vehicle-panel" id="vehicles">
            <div className="panel-heading">
              <div>
                <h3>Vehicle Monitoring</h3>
                <p>Latest readings from connected vehicles</p>
              </div>

              <span className="subtle-count">
                {vehicles.length} vehicles
              </span>
            </div>

            <div className="vehicle-list">
              {vehicles.map((vehicle) => {
                const key = `${vehicle.source}/${vehicle.vehicle_id}`
                const isSelected = key === selectedVehicle

                return (
                  <button
                    key={key}
                    className={`vehicle-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedVehicle(key)}
                  >
                    <div className="vehicle-symbol">
                      <CarFront size={20} />
                    </div>

                    <div className="vehicle-name">
                      <strong>{vehicle.vehicle_id}</strong>
                      <small>{vehicle.source.toUpperCase()}</small>
                    </div>

                    <div className="vehicle-speed">
                      <strong>
                        {numberValue(vehicle.speed_kmh).toFixed(1)}
                      </strong>
                      <small>km/h</small>
                    </div>

                    <span className="vehicle-arrow">›</span>
                  </button>
                )
              })}

              {vehicles.length === 0 && (
                <div className="empty-state">
                  Waiting for vehicle telemetry...
                </div>
              )}
            </div>
          </div>

          <div className="panel detail-panel">
            <div className="panel-heading">
              <div>
                <h3>Vehicle Details</h3>
                <p>Selected vehicle's latest telemetry</p>
              </div>

              <span className="live-tag">LIVE</span>
            </div>

            {selected ? (
              <>
                <div className="selected-vehicle">
                  <div className="selected-car-icon">
                    <CarFront size={26} />
                  </div>

                  <div>
                    <h3>{selected.vehicle_id}</h3>
                    <span>{selected.source.toUpperCase()} PLATFORM</span>
                  </div>
                </div>

                <div className="sensor-grid">
                  <div className="sensor-card">
                    <Gauge size={19} />
                    <span>Speed</span>
                    <strong>
                      {numberValue(selected.speed_kmh).toFixed(1)}{' '}
                      <small>km/h</small>
                    </strong>
                  </div>

                  <div className="sensor-card">
                    <Thermometer size={19} />
                    <span>Engine Temp.</span>
                    <strong>
                      {numberValue(selected.engine_temp_c).toFixed(1)}{' '}
                      <small>°C</small>
                    </strong>
                  </div>

                  <div className="sensor-card">
                    <Fuel size={19} />
                    <span>Fuel Level</span>
                    <strong>
                      {numberValue(selected.fuel_pct).toFixed(1)}{' '}
                      <small>%</small>
                    </strong>
                  </div>

                  <div className="sensor-card">
                    <Battery size={19} />
                    <span>Battery</span>
                    <strong>
                      {numberValue(selected.battery_v).toFixed(2)}{' '}
                      <small>V</small>
                    </strong>
                  </div>
                </div>

                <HealthScoreCard
                  engine_temp_c={selected.engine_temp_c}
                  battery_v={selected.battery_v}
                  fuel_pct={selected.fuel_pct}
                />

                <div className="last-event">
                  <Clock3 size={15} />
                  Last event: {formatTime(selected.last_event_time)}
                </div>
              </>
            ) : (
              <div className="empty-state">
                Select a vehicle to view its telemetry.
              </div>
            )}
          </div>
        </section>

        <section className="panel analytics-panel" id="analytics">
          <div className="panel-heading">
            <div>
              <h3>Telemetry Analytics</h3>
              <p>
                {selected
                  ? `Recent readings · ${selected.vehicle_id}`
                  : 'Select a vehicle to view readings'}
              </p>
            </div>

            <span className="subtle-count">Recent events</span>
          </div>

          <div className="chart-grid">
            <div className="chart-card">
              <h4>
                <Gauge size={16} /> Speed <span>(km/h)</span>
              </h4>

              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      stroke="#293244"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="time"
                      tick={{ fill: '#8792a6', fontSize: 10 }}
                    />
                    <YAxis tick={{ fill: '#8792a6', fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        background: '#171e2b',
                        border: '1px solid #303b50',
                        borderRadius: 8,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="speed"
                      stroke="#8b7cff"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <h4>
                <Thermometer size={16} /> Engine Temperature <span>(°C)</span>
              </h4>

              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      stroke="#293244"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="time"
                      tick={{ fill: '#8792a6', fontSize: 10 }}
                    />
                    <YAxis tick={{ fill: '#8792a6', fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        background: '#171e2b',
                        border: '1px solid #303b50',
                        borderRadius: 8,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      stroke="#f59e65"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>

        <section className="bottom-grid">
          <div className="panel alerts-panel" id="alerts">
            <div className="panel-heading">
              <div>
                <h3>Recent Alerts</h3>
                <p>Detected unusual telemetry readings</p>
              </div>

              <AlertTriangle size={19} className="alert-heading-icon" />
            </div>

            <div className="alerts-list">
              {alerts.slice(0, 6).map((alert) => (
                <div className="alert-row" key={alert.id}>
                  <div className="alert-symbol">
                    <AlertTriangle size={17} />
                  </div>

                  <div className="alert-info">
                    <strong>{alert.type.replaceAll('_', ' ')}</strong>
                    <p>{alert.detail}</p>
                    <small>
                      {alert.vehicle_id} · {alert.source?.toUpperCase()}
                    </small>
                  </div>

                  <span className="alert-time">
                    {new Date(alert.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ))}

              {alerts.length === 0 && (
                <div className="empty-state">
                  <CheckCircle2 size={20} />
                  No alerts recorded.
                </div>
              )}
            </div>
          </div>

          <div className="panel quality-panel" id="quality">
            <div className="panel-heading">
              <div>
                <h3>Data Reliability</h3>
                <p>Backend ingestion statistics</p>
              </div>

              <Database size={19} className="quality-heading-icon" />
            </div>

            <div className="quality-list">
              <div>
                <span><CheckCircle2 size={16} /> Total events</span>
                <strong>{quality.total_events}</strong>
              </div>

              <div>
                <span><Clock3 size={16} /> Late events</span>
                <strong>{quality.late_events}</strong>
              </div>

              <div>
                <span><TrendingUp size={16} /> Out-of-order events</span>
                <strong>{quality.out_of_order_events}</strong>
              </div>

              <div>
                <span><AlertTriangle size={16} /> Rejected events</span>
                <strong>{quality.rejected_events}</strong>
              </div>

              <div>
                <span><Zap size={16} /> Duplicate events</span>
                <strong>{quality.duplicate_events}</strong>
              </div>
            </div>
          </div>
        </section>

        <footer className="page-footer">
          DriveTrace 2.0 · Connected Vehicle Data Reliability & Intelligence
          Platform
          <span>Simulated telemetry environment</span>
        </footer>
      </main>
    </div>
  )
}

export default App