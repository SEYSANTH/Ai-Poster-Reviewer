export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AnalysisData {
  textDensity: number;
  colorContrast: number;
  objectCount: number;
}

export interface Scores {
  textReadability: number;
  colorBalance: number;
  layoutSimplicity: number;
  total: number;
}

export interface AIFeedback {
  posterScore: number;
  summary: string;
  suggestions: string[];
  scoreExplanation: string;
}

export interface PosterReview {
  id: string;
  userId: string;
  posterHash: string;
  fileName: string;
  imageUrl: string;
  date: string;
  scores: Scores;
  feedback: AIFeedback;
}