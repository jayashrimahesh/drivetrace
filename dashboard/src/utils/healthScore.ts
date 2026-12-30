
interface HealthInput {
  engine_temp_c: string | number | null
  battery_v: string | number | null
  fuel_pct: string | number | null
}

interface HealthResult {
  score: number
  status: 'Healthy' | 'Warning' | 'Critical' | 'Insufficient Data'
  reasons: string[]
}

function toNumber(value: string | number | null): number | null {
  if (value === null || value === '') return null

  const result = Number(value)

  return Number.isFinite(result) ? result : null
}

export function calculateHealth(input: HealthInput): HealthResult {
  let score = 100
  const reasons: string[] = []

  const temperature = toNumber(input.engine_temp_c)
  const battery = toNumber(input.battery_v)
  const fuel = toNumber(input.fuel_pct)

  let availableReadings = 0

  // Engine temperature assessment
  if (temperature !== null) {
    availableReadings++

    if (temperature > 110) {
      score -= 35
      reasons.push('Critical engine temperature')
    } else if (temperature > 100) {
      score -= 15
      reasons.push('High engine temperature')
    }
  }

  // Battery assessment
  if (battery !== null) {
    availableReadings++

    if (battery < 11.8) {
      score -= 25
      reasons.push('Low battery voltage')
    } else if (battery < 12.2) {
      score -= 10
      reasons.push('Battery voltage needs attention')
    }
  }

  // Fuel assessment
  if (fuel !== null) {
    availableReadings++

    if (fuel < 10) {
      score -= 15
      reasons.push('Very low fuel')
    } else if (fuel < 20) {
      score -= 5
      reasons.push('Low fuel')
    }
  }

  if (availableReadings === 0) {
    return {
      score: 0,
      status: 'Insufficient Data',
      reasons: ['No usable sensor readings']
    }
  }

  score = Math.max(0, score)

  let status: HealthResult['status']

  if (score >= 80) {
    status = 'Healthy'
  } else if (score >= 50) {
    status = 'Warning'
  } else {
    status = 'Critical'
  }

  if (reasons.length === 0) {
    reasons.push('No threshold violations detected')
  }

  return {
    score,
    status,
    reasons
  }
}
