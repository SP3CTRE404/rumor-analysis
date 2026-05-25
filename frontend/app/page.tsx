"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { NetworkIcon, BrainCircuit, Activity, Search } from "lucide-react"

export default function HomePage() {
  const [rumour, setRumour] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rumour.trim()) return

    setIsLoading(true)
    // Store the rumour in sessionStorage to pass to results page
    sessionStorage.setItem("rumourText", rumour)
    router.push("/results")
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 border border-primary/20">
            <NetworkIcon className="w-5 h-5 text-primary" />
          </div>
          <span className="text-lg font-semibold text-foreground">Digital Twin System for Rumor Analysis</span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="max-w-2xl w-full text-center">
          {/* Title Section */}
          <div className="mb-12">
            <p className="text-primary text-sm font-medium tracking-wide uppercase mb-4">
              Rumor Analysis
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance leading-tight">
              Digital Twin for Rumour Analysis
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto text-pretty">
              Analyze potential misinformation using advanced AI models, 
              fact-checking, and network virality prediction through hysteria modeling.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-3 gap-4 mb-12">
            <FeatureCard 
              icon={<BrainCircuit className="w-5 h-5" />}
              label="Severity Analysis"
            />
            <FeatureCard 
              icon={<Search className="w-5 h-5" />}
              label="Fact Checking"
            />
            <FeatureCard 
              icon={<Activity className="w-5 h-5" />}
              label="Spread Prediction"
            />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="w-full">
            <div className="relative">
              <Textarea
                value={rumour}
                onChange={(e) => setRumour(e.target.value)}
                placeholder="Enter the rumour text to analyze..."
                className="min-h-[140px] bg-card border-border text-foreground placeholder:text-muted-foreground resize-none text-base p-4 pr-4 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary"
              />
            </div>
            <Button
              type="submit"
              disabled={!rumour.trim() || isLoading}
              className="mt-4 w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-6 rounded-xl text-base transition-all"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Analyzing...
                </span>
              ) : (
                "Analyze Rumor"
              )}
            </Button>
          </form>

          {/* Footer Note */}
          <p className="mt-8 text-sm text-muted-foreground">
            Powered by RoBERTa, Flan-T5, TinyLlama, and SIR epidemic modeling
          </p>
        </div>
      </div>
    </main>
  )
}

function FeatureCard({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border">
      <div className="text-primary">{icon}</div>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  )
}

