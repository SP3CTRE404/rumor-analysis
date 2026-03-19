"use client"

import { useMemo } from "react"

interface StanceChartProps {
  responses: Array<{
    stance: string
    text: string
  }>
}

export function StanceChart({ responses }: StanceChartProps) {
  const distribution = useMemo(() => {
    const counts = {
      supportive: 0,
      neutral: 0,
      fear: 0,
    }

    responses.forEach(r => {
      const stance = r.stance.toLowerCase()
      if (stance.includes("supportive") || stance.includes("positive")) {
        counts.supportive++
      } else if (stance.includes("fear") || stance.includes("negative")) {
        counts.fear++
      } else {
        counts.neutral++
      }
    })

    const total = responses.length || 1
    return {
      supportive: (counts.supportive / total) * 100,
      neutral: (counts.neutral / total) * 100,
      fear: (counts.fear / total) * 100,
    }
  }, [responses])

  return (
    <div className="space-y-4">
      {/* Stacked bar */}
      <div className="h-8 rounded-lg overflow-hidden flex">
        <div 
          className="bg-chart-1 transition-all duration-500"
          style={{ width: `${distribution.supportive}%` }}
        />
        <div 
          className="bg-muted-foreground/50 transition-all duration-500"
          style={{ width: `${distribution.neutral}%` }}
        />
        <div 
          className="bg-chart-2 transition-all duration-500"
          style={{ width: `${distribution.fear}%` }}
        />
      </div>

      {/* Legend */}
      <div className="space-y-3">
        <StanceLegendItem 
          color="bg-chart-1" 
          label="Supportive" 
          percentage={distribution.supportive} 
        />
        <StanceLegendItem 
          color="bg-muted-foreground/50" 
          label="Neutral" 
          percentage={distribution.neutral} 
        />
        <StanceLegendItem 
          color="bg-chart-2" 
          label="Fear/Negative" 
          percentage={distribution.fear} 
        />
      </div>

      {/* Total responses */}
      <p className="text-xs text-muted-foreground pt-2 border-t border-border">
        Based on {responses.length} synthetic agent responses
      </p>
    </div>
  )
}

function StanceLegendItem({ 
  color, 
  label, 
  percentage 
}: { 
  color: string
  label: string
  percentage: number 
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-sm ${color}`} />
        <span className="text-sm text-foreground">{label}</span>
      </div>
      <span className="text-sm font-medium text-foreground">
        {percentage.toFixed(1)}%
      </span>
    </div>
  )
}
