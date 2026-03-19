"use client"

import { useEffect, useRef, useState } from "react"

interface Node {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  status: "susceptible" | "infected" | "recovered"
  radius: number
}

interface Edge {
  source: number
  target: number
}

interface NetworkGraphProps {
  peakInfection: number
  fearRatio: number
  severity: number
}

export function NetworkGraph({ peakInfection, fearRatio, severity }: NetworkGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isSimulating, setIsSimulating] = useState(true)
  const nodesRef = useRef<Node[]>([])
  const edgesRef = useRef<Edge[]>([])
  const animationRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * window.devicePixelRatio
      canvas.height = rect.height * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }
    resize()

    const width = canvas.getBoundingClientRect().width
    const height = canvas.getBoundingClientRect().height

    // Initialize nodes based on analysis results
    const nodeCount = Math.min(Math.max(peakInfection * 2, 30), 80)
    const nodes: Node[] = []
    const edges: Edge[] = []

    // Create nodes in a clustered layout
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2
      const radius = 100 + Math.random() * 100
      nodes.push({
        id: i,
        x: width / 2 + Math.cos(angle) * radius + (Math.random() - 0.5) * 80,
        y: height / 2 + Math.sin(angle) * radius + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        status: i === 0 ? "infected" : "susceptible",
        radius: 4 + Math.random() * 4,
      })
    }

    // Create edges (network connections)
    for (let i = 0; i < nodeCount; i++) {
      const connectionCount = Math.floor(Math.random() * 3) + 1
      for (let j = 0; j < connectionCount; j++) {
        const target = Math.floor(Math.random() * nodeCount)
        if (target !== i && !edges.some(e => 
          (e.source === i && e.target === target) || 
          (e.source === target && e.target === i)
        )) {
          edges.push({ source: i, target })
        }
      }
    }

    nodesRef.current = nodes
    edgesRef.current = edges

    // SIR simulation parameters based on analysis
    const infectionRate = 0.02 + (severity / 5) * 0.03
    const recoveryRate = 0.01
    let infectedCount = 1
    const maxInfected = Math.min(peakInfection, nodeCount)

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height)

      // Draw edges
      ctx.strokeStyle = "rgba(100, 180, 160, 0.15)"
      ctx.lineWidth = 1
      edges.forEach(edge => {
        const source = nodes[edge.source]
        const target = nodes[edge.target]
        ctx.beginPath()
        ctx.moveTo(source.x, source.y)
        ctx.lineTo(target.x, target.y)
        ctx.stroke()
      })

      // Update and draw nodes
      nodes.forEach((node, i) => {
        // Simple physics
        node.x += node.vx
        node.y += node.vy
        node.vx *= 0.99
        node.vy *= 0.99

        // Boundary check
        if (node.x < 20 || node.x > width - 20) node.vx *= -1
        if (node.y < 20 || node.y > height - 20) node.vy *= -1

        // Center attraction
        const dx = width / 2 - node.x
        const dy = height / 2 - node.y
        node.vx += dx * 0.0001
        node.vy += dy * 0.0001

        // SIR infection spread
        if (node.status === "susceptible" && infectedCount < maxInfected) {
          edges.forEach(edge => {
            if (edge.source === i || edge.target === i) {
              const neighbor = nodes[edge.source === i ? edge.target : edge.source]
              if (neighbor.status === "infected" && Math.random() < infectionRate) {
                node.status = "infected"
                infectedCount++
              }
            }
          })
        }

        // Recovery
        if (node.status === "infected" && Math.random() < recoveryRate) {
          node.status = "recovered"
        }

        // Draw node
        ctx.beginPath()
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
        
        switch (node.status) {
          case "susceptible":
            ctx.fillStyle = "rgba(100, 180, 160, 0.6)"
            break
          case "infected":
            ctx.fillStyle = "rgba(220, 90, 80, 0.9)"
            // Glow effect for infected nodes
            ctx.shadowColor = "rgba(220, 90, 80, 0.5)"
            ctx.shadowBlur = 10
            break
          case "recovered":
            ctx.fillStyle = "rgba(100, 140, 200, 0.6)"
            break
        }
        
        ctx.fill()
        ctx.shadowBlur = 0
      })

      // Draw legend
      ctx.font = "12px sans-serif"
      const legendY = height - 20
      
      ctx.fillStyle = "rgba(100, 180, 160, 0.8)"
      ctx.beginPath()
      ctx.arc(20, legendY, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "rgba(200, 200, 200, 0.8)"
      ctx.fillText("Susceptible", 32, legendY + 4)

      ctx.fillStyle = "rgba(220, 90, 80, 0.9)"
      ctx.beginPath()
      ctx.arc(120, legendY, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "rgba(200, 200, 200, 0.8)"
      ctx.fillText("Infected", 132, legendY + 4)

      ctx.fillStyle = "rgba(100, 140, 200, 0.8)"
      ctx.beginPath()
      ctx.arc(200, legendY, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "rgba(200, 200, 200, 0.8)"
      ctx.fillText("Recovered", 212, legendY + 4)

      if (isSimulating) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [peakInfection, fearRatio, severity, isSimulating])

  return (
    <div className="relative">
      <canvas 
        ref={canvasRef} 
        className="w-full h-[400px] rounded-lg bg-background/50"
        style={{ display: "block" }}
      />
      <button
        onClick={() => setIsSimulating(!isSimulating)}
        className="absolute top-4 right-4 px-3 py-1.5 text-xs bg-secondary/80 hover:bg-secondary text-secondary-foreground rounded-lg transition-colors"
      >
        {isSimulating ? "Pause" : "Resume"}
      </button>
    </div>
  )
}
