import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const maxDuration = 300 // Allow up to 5 minutes of serverless execution

export async function POST(request: Request) {
  try {
    const { rumour } = await request.json()

    if (!rumour || typeof rumour !== "string") {
      return NextResponse.json(
        { error: "Rumour text is required" },
        { status: 400 }
      )
    }

    // Try to connect to the Flask backend
    // Change this URL to match your backend location
    const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000"
    
    try {
      const backendResponse = await fetch(`${BACKEND_URL}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: rumour, count: 5 }),
        // Set a timeout to avoid hanging
        signal: AbortSignal.timeout(120000), // 2 minutes for the AI analysis
      })

      if (backendResponse.ok) {
        const data = await backendResponse.json()
        
        let verdict = "UNVERIFIED"
        if (data.analysis?.verification?.status === "Debunked") verdict = "FALSE"
        else if (data.analysis?.verification?.status === "Verified") verdict = "VERIFIED"

        let fearRatio = 0
        const socialFeed = data.social_feed || []
        if (socialFeed.length > 0) {
          const fearCount = socialFeed.filter((c: any) => c.stance === "Fear/Negative").length
          fearRatio = (fearCount / socialFeed.length) * 100
        }

        // Map the backend response to our frontend format
        const timeline = data.simulation?.time?.map((t: number, i: number) => ({
          time: Number(t.toFixed(1)),
          susceptible: Math.round(data.simulation.susceptible[i]),
          infected: Math.round(data.simulation.infected[i]),
          recovered: Math.round(data.simulation.recovered[i])
        })) || []

        return NextResponse.json({
          rumour: rumour,
          severity: data.analysis?.severity || 1,
          verdict: verdict,
          reliabilityScore: data.analysis?.verification?.reliability || 0,
          threatIndex: data.threat_score || 0,
          fearRatio: fearRatio,
          peakInfection: data.simulation?.peak_infection || 1,
          timeToPeak: Math.round(data.simulation?.time_to_peak || 0),
          timeline: timeline,
          agentResponses: socialFeed,
        })
      }
    } catch (backendError) {
      console.log("Backend connection failed:", backendError)
      // Fall through to simulated response
    }

    // If backend is not available, return simulated data for demonstration
    const simulatedResponse = generateSimulatedAnalysis(rumour)
    return NextResponse.json(simulatedResponse)

  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json(
      { error: "Failed to analyze rumour" },
      { status: 500 }
    )
  }
}

function generateSimulatedAnalysis(rumour: string) {
  // Generate somewhat realistic simulated data based on rumour characteristics
  const wordCount = rumour.split(" ").length
  const hasExclamation = rumour.includes("!")
  const hasQuestion = rumour.includes("?")
  
  // Higher severity for longer, more sensational content
  let baseSeverity = Math.min(Math.floor(wordCount / 5) + 1, 5)
  
  // Keyword override for simulated fallback
  const triggers = ["bomb", "blast", "explosion", "kill", "suicide", "murder", "terrorist", "weapon", "nuclear", "biohazard", "attack"]
  if (triggers.some(t => rumour.toLowerCase().includes(t))) {
    baseSeverity = 5
  }
  
  const severity = hasExclamation ? Math.min(baseSeverity + 1, 5) : baseSeverity

  // Fear ratio based on severity
  const fearRatio = 10 + severity * 5 + Math.random() * 15

  // Peak infection based on severity and fear
  const peakInfection = Math.floor(10 + severity * 8 + fearRatio * 0.5)

  // Time to peak (hours) - lower severity spreads slower
  const timeToPeak = Math.floor(24 - severity * 4 + Math.random() * 8)

  // Composite threat index
  const threatIndex = Math.min(Math.floor((severity + fearRatio / 10) / 2 + 1), 10)

  // Generate mock timeline based on SIR model shape
  const population = 1000
  const timeline = []
  let s = population - 1
  let i_val = 1
  let r = 0
  const beta = 0.5 + severity * 0.2
  const gamma = 0.2
  for (let t = 0; t <= 50; t++) {
    timeline.push({ time: t, susceptible: Math.round(s), infected: Math.round(i_val), recovered: Math.round(r) })
    const dS = -beta * s * i_val / population
    const dI = beta * s * i_val / population - gamma * i_val
    const dR = gamma * i_val
    s += dS
    i_val += dI
    r += dR
  }

  return {
    rumour,
    severity,
    verdict: hasQuestion ? "UNVERIFIED" : Math.random() > 0.7 ? "FALSE" : "UNVERIFIED",
    reliabilityScore: Math.random() * 0.5,
    threatIndex,
    fearRatio,
    peakInfection,
    timeToPeak,
    timeline,
    agentResponses: [
      { 
        stance: "Neutral", 
        text: "I'm not sure about this, need to verify from multiple sources before sharing." 
      },
      { 
        stance: "Supportive/Positive", 
        text: "This seems plausible based on what I've seen elsewhere. Worth keeping an eye on." 
      },
      { 
        stance: "Fear", 
        text: "This is very concerning if true! We need to be aware of what's happening." 
      },
      { 
        stance: "Neutral", 
        text: "Let's wait for official confirmation before drawing any conclusions." 
      },
      { 
        stance: "Supportive/Positive", 
        text: "Interesting information, thanks for bringing this to our attention." 
      },
      { 
        stance: "Fear", 
        text: "This could have serious implications - everyone should be careful!" 
      },
      { 
        stance: "Neutral", 
        text: "Hard to say without more context. Does anyone have additional sources?" 
      },
      { 
        stance: "Supportive/Positive", 
        text: "I've heard similar reports from other channels, seems to check out." 
      },
    ],
  }
}
