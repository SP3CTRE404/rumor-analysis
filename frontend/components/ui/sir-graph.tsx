"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts"

interface TimelineData {
  time: number
  susceptible: number
  infected: number
  recovered: number
}

interface SIRGraphProps {
  timeline: TimelineData[]
}

export function SIRGraph({ timeline }: SIRGraphProps) {
  if (!timeline || timeline.length === 0) {
    return (
      <div className="flex h-full w-full min-h-[300px] items-center justify-center bg-secondary/20 rounded-xl relative border border-border">
        <p className="text-muted-foreground">Simulation data not available</p>
      </div>
    )
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={timeline}
          margin={{
            top: 10,
            right: 10,
            left: 0,
            bottom: 0,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="time" 
            tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} 
            axisLine={false} 
            tickLine={false} 
            tickFormatter={(val) => `T=${val}`}
          />
          <YAxis 
            tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} 
            axisLine={false} 
            tickLine={false} 
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              color: "hsl(var(--foreground))",
            }}
            itemStyle={{ fontSize: "14px", fontWeight: "bold" }}
            labelStyle={{ color: "hsl(var(--muted-foreground))", marginBottom: "4px" }}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
          <Line
            type="monotone"
            dataKey="susceptible"
            name="Susceptible"
            stroke="#4ADE80"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="infected"
            name="Infected"
            stroke="#F87171"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="recovered"
            name="Recovered"
            stroke="#94A3B8"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
