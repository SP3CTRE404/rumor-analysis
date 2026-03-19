"use client"

interface ThreatGaugeProps {
  value: number // 1-10
}

export function ThreatGauge({ value }: ThreatGaugeProps) {
  const normalizedValue = Math.min(Math.max(value, 0), 10)
  const percentage = (normalizedValue / 10) * 100
  const rotation = (percentage / 100) * 180 - 90 // -90 to 90 degrees

  const getColor = () => {
    if (normalizedValue <= 3) return "text-chart-1" // Low - teal/green
    if (normalizedValue <= 6) return "text-chart-3" // Medium - yellow
    return "text-chart-2" // High - red
  }

  const getLabel = () => {
    if (normalizedValue <= 3) return "Low Risk"
    if (normalizedValue <= 6) return "Medium Risk"
    return "High Risk"
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-24 overflow-hidden">
        {/* Background arc */}
        <svg className="w-full h-full" viewBox="0 0 200 100">
          {/* Track */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
            className="text-secondary"
          />
          {/* Progress arc segments */}
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgb(100, 180, 160)" />
              <stop offset="50%" stopColor="rgb(200, 180, 100)" />
              <stop offset="100%" stopColor="rgb(220, 90, 80)" />
            </linearGradient>
          </defs>
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${(percentage / 100) * 251.2} 251.2`}
          />
          {/* Needle */}
          <g transform={`rotate(${rotation}, 100, 100)`}>
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="35"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              className="text-foreground"
            />
            <circle
              cx="100"
              cy="100"
              r="8"
              fill="currentColor"
              className="text-foreground"
            />
          </g>
        </svg>
      </div>
      
      {/* Value display */}
      <div className="text-center mt-2">
        <span className={`text-4xl font-bold ${getColor()}`}>{normalizedValue}</span>
        <span className="text-2xl text-muted-foreground">/10</span>
      </div>
      <p className={`text-sm font-medium mt-1 ${getColor()}`}>{getLabel()}</p>

      {/* Scale labels */}
      <div className="flex justify-between w-48 mt-4 text-xs text-muted-foreground">
        <span>0</span>
        <span>5</span>
        <span>10</span>
      </div>
    </div>
  )
}
