export interface Comment {
  id: number;
  user: string;
  text: string;
  stance: "Fear/Negative" | "Supportive/Positive" | "Neutral";
}

export interface SimulationData {
  time: number[];
  susceptible: number[];
  infected: number[];
  recovered: number[];
  peak_infection: number;
  time_to_peak: number;
}

export interface AnalysisResponse {
  status: string;
  threat_score: number;
  analysis: {
    severity: number;
    verification: {
      status: string;
      reliability: number;
    };
  };
  social_feed: Comment[];
  simulation: SimulationData;
}