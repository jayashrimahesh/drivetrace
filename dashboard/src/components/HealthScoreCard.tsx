
import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { calculateHealth } from '../utils/healthScore'

interface Props {
  engine_temp_c: string | number | null
  battery_v: string | number | null
  fuel_pct: string | number | null
}

function HealthScoreCard({
  engine_temp_c,
  battery_v,
  fuel_pct,
}: Props) {
  const health = calculateHealth({
    engine_temp_c,
    battery_v,
    fuel_pct,
  })

  const statusClass = health.status.toLowerCase().replaceAll(' ', '-')

  return (
    <div className="health-card">
      <div className="health-card-heading">
        <div>
          <h4><Activity size={17} /> Vehicle Health Score</h4>
          <p>Based on latest available sensor readings</p>
        </div>

        <span className={`health-status ${statusClass}`}>
          {health.status}
        </span>
      </div>

      <div className="health-score-row">
        <div className="health-score-number">
          {health.score}
          <span>/100</span>
        </div>

        <div className="health-score-track">
          <div
            className={`health-score-fill ${statusClass}`}
            style={{ width: `${health.score}%` }}
          />
        </div>
      </div>

      <div className="health-reasons">
        {health.reasons.map((reason, index) => (
          <div className="health-reason" key={index}>
            {health.status === 'Healthy' ? (
              <CheckCircle2 size={15} />
            ) : (
              <AlertTriangle size={15} />
            )}
            <span>{reason}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default HealthScoreCard
