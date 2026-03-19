"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  NetworkIcon, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  Activity,
  Users,
  TrendingUp,
  Clock,
  RefreshCw
} from "lucide-react"
import { NetworkGraph } from "@/components/ui/network-graph"
import { ThreatGauge } from "@/components/ui/threat-gauge"
import { StanceChart } from "@/components/ui/stance-chart"
import { SIRGraph } from "@/components/ui/sir-graph"

interface AnalysisResult {
  rumour: string
  severity: number
  verdict: string
  reliabilityScore: number
  threatIndex: number
  fearRatio: number
  peakInfection: number
  timeToPeak: number
  timeline: Array<{
    time: number
    susceptible: number
    infected: number
    recovered: number
  }>
  agentResponses: Array<{
    stance: string
    text: string
  }>
}

export default function ResultsPage() {
  const router = useRouter()
  const [rumour, setRumour] = useState<string>("")
  const [isLoading, setIsLoading] = useState(true)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const analyzeRumour = useCallback(async (rumourText: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rumour: rumourText }),
      })

      if (!response.ok) {
        throw new Error("Failed to analyze rumour")
      }

      const data = await response.json()
      setResult(data)
    } catch {
      setError("Failed to connect to analysis backend. Using simulated data for demonstration.")
      // Simulate results for demo purposes
      setResult(generateSimulatedResult(rumourText))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const storedRumour = sessionStorage.getItem("rumourText")
    if (!storedRumour) {
      router.push("/")
      return
    }
    setRumour(storedRumour)
    analyzeRumour(storedRumour)
  }, [router, analyzeRumour])

  if (isLoading) {
    return <LoadingState />
  }

  if (!result) {
    return null
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 border border-primary/20">
                <NetworkIcon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-lg font-semibold text-foreground">Analysis Results</span>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => analyzeRumour(rumour)}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Re-analyze
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-chart-3/10 border border-chart-3/20 text-chart-3 text-sm flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Rumour Text */}
        <Card className="mb-6 bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Analyzed Rumour</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground text-lg leading-relaxed">{`"${rumour}"`}</p>
          </CardContent>
        </Card>

        {/* Main Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard
            icon={<AlertTriangle className="w-5 h-5" />}
            label="Severity Level"
            value={`${result.severity}/5`}
            color={result.severity >= 4 ? "destructive" : result.severity >= 2 ? "warning" : "success"}
          />
          <MetricCard
            icon={getVerdictIcon(result.verdict)}
            label="Fact Check"
            value={result.verdict}
            subtext={`Reliability: ${(result.reliabilityScore * 100).toFixed(0)}%`}
            color={result.verdict === "VERIFIED" ? "success" : result.verdict === "FALSE" ? "destructive" : "warning"}
          />
          <MetricCard
            icon={<TrendingUp className="w-5 h-5" />}
            label="Peak Spread"
            value={`${result.peakInfection} nodes`}
            subtext={`Time to peak: ${result.timeToPeak}h`}
          />
          <MetricCard
            icon={<Users className="w-5 h-5" />}
            label="Fear Ratio"
            value={`${result.fearRatio.toFixed(1)}%`}
            color={result.fearRatio > 30 ? "destructive" : result.fearRatio > 15 ? "warning" : "success"}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Threat Gauge */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Composite Threat Index
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ThreatGauge value={result.threatIndex} />
            </CardContent>
          </Card>

          {/* Stance Distribution */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Crowd Stance Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <StanceChart responses={result.agentResponses} />
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Analysis Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PipelineSteps />
            </CardContent>
          </Card>
        </div>

        {/* Network Visualization */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <NetworkIcon className="w-5 h-5 text-primary" />
                Network Visualization
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Visual cascade simulation of nodes propagating rumour
              </p>
            </CardHeader>
            <CardContent>
              <NetworkGraph 
                peakInfection={result.peakInfection} 
                fearRatio={result.fearRatio}
                severity={result.severity}
              />
            </CardContent>
          </Card>

          <Card className="bg-card border-border h-full">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Epidemic Spread Chart
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Deterministic SIR model generated by the backend
              </p>
            </CardHeader>
            <CardContent>
              <SIRGraph timeline={result.timeline} />
            </CardContent>
          </Card>
        </div>

        {/* Agent Responses */}
        <Card className="mt-6 bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Representative Agent Samples</CardTitle>
            <p className="text-sm text-muted-foreground">
              Synthetic user personas generated by TinyLlama-1.1B
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.agentResponses.slice(0, 6).map((response, i) => (
                <div key={i} className="p-4 rounded-xl bg-secondary/50 border border-border">
                  <Badge 
                    variant="outline" 
                    className={getStanceBadgeClass(response.stance)}
                  >
                    {response.stance}
                  </Badge>
                  <p className="mt-3 text-sm text-foreground/80 line-clamp-3">
                    {response.text}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}

function LoadingState() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-6" />
        <h2 className="text-xl font-semibold text-foreground mb-2">Analyzing Rumour</h2>
        <p className="text-muted-foreground">Running cognitive pipeline...</p>
        <div className="mt-8 space-y-3 text-left max-w-xs mx-auto">
          <LoadingStep label="Severity Quantification" delay={0} />
          <LoadingStep label="RAG Evidence Retrieval" delay={1} />
          <LoadingStep label="Digital Twin Simulation" delay={2} />
          <LoadingStep label="Crowd Stance Analysis" delay={3} />
          <LoadingStep label="Network Virality Prediction" delay={4} />
        </div>
      </div>
    </main>
  )
}

function LoadingStep({ label, delay }: { label: string; delay: number }) {
  return (
    <div 
      className="flex items-center gap-3 text-sm animate-pulse"
      style={{ animationDelay: `${delay * 0.5}s` }}
    >
      <div className="w-2 h-2 rounded-full bg-primary" />
      <span className="text-muted-foreground">{label}</span>
    </div>
  )
}

function MetricCard({ 
  icon, 
  label, 
  value, 
  subtext, 
  color = "default" 
}: { 
  icon: React.ReactNode
  label: string
  value: string
  subtext?: string
  color?: "default" | "success" | "warning" | "destructive"
}) {
  const colorClasses = {
    default: "text-foreground",
    success: "text-chart-1",
    warning: "text-chart-3",
    destructive: "text-chart-2"
  }

  return (
    <Card className="bg-card border-border">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="text-primary">{icon}</div>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
        <p className={`text-2xl font-bold ${colorClasses[color]}`}>{value}</p>
        {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
      </CardContent>
    </Card>
  )
}

function PipelineSteps() {
  const steps = [
    { name: "RoBERTa Severity", status: "complete" },
    { name: "Flan-T5 + DDG RAG", status: "complete" },
    { name: "TinyLlama Simulation", status: "complete" },
    { name: "Twitter-RoBERTa Stance", status: "complete" },
    { name: "SIR Model Prediction", status: "complete" },
  ]

  return (
    <div className="space-y-3">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-primary" />
          </div>
          <span className="text-sm text-foreground">{step.name}</span>
        </div>
      ))}
    </div>
  )
}

function getVerdictIcon(verdict: string) {
  switch (verdict) {
    case "VERIFIED":
      return <CheckCircle2 className="w-5 h-5" />
    case "FALSE":
      return <XCircle className="w-5 h-5" />
    default:
      return <AlertTriangle className="w-5 h-5" />
  }
}

function getStanceBadgeClass(stance: string) {
  switch (stance.toLowerCase()) {
    case "supportive":
    case "supportive/positive":
      return "border-chart-1 text-chart-1"
    case "neutral":
      return "border-muted-foreground text-muted-foreground"
    case "fear":
    case "negative":
      return "border-chart-2 text-chart-2"
    default:
      return "border-muted-foreground text-muted-foreground"
  }
}

function generateSimulatedResult(rumour: string): AnalysisResult {
  const severity = Math.floor(Math.random() * 3) + 1
  const fearRatio = Math.random() * 40 + 5
  
  // Generate a very rudimentary stub timeline just to satisfy types if absolutely needed
  const timeline = []
  for (let t = 0; t <= 50; t++) {
    timeline.push({ time: t, susceptible: 1000 - t*10, infected: t*t, recovered: t*10 })
  }

  return {
    rumour,
    severity,
    verdict: "UNVERIFIED",
    reliabilityScore: Math.random() * 0.5,
    threatIndex: Math.floor(Math.random() * 5) + 1,
    fearRatio,
    peakInfection: Math.floor(Math.random() * 50) + 10,
    timeToPeak: Math.floor(Math.random() * 24),
    timeline,
    agentResponses: [
      { stance: "Neutral", text: "I'm not sure about this, need to verify from multiple sources before sharing." },
      { stance: "Supportive/Positive", text: "This seems plausible, I've heard similar things from other sources." },
      { stance: "Fear", text: "This is concerning if true! We need to spread awareness about this immediately." },
      { stance: "Neutral", text: "Let's wait for official confirmation before jumping to conclusions." },
      { stance: "Supportive/Positive", text: "Interesting information, thanks for sharing this with us." },
      { stance: "Fear", text: "Oh no, this could have serious implications for everyone!" },
    ]
  }
}
