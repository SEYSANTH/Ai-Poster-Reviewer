import { AnalysisData, Scores } from '../types';

// Generates a deterministic number from a hash string for a given range.
const getDeterministicValue = (hash: string, index: number, max: number, min: number = 0) => {
    // Take a slice of the hash
    const slice = hash.substring(index * 2, index * 2 + 2);
    // Convert hex slice to a number between 0 and 255
    const value = parseInt(slice, 16);
    // Scale it to the desired range
    return min + (value / 255) * (max - min);
}

// Simulates a call to Google Cloud Vision API deterministically
export const analyzeImage = (posterHash: string): Promise<AnalysisData> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        textDensity: getDeterministicValue(posterHash, 0, 0.8),       // 0 to 0.8
        colorContrast: getDeterministicValue(posterHash, 1, 15, 1),  // 1 to 16
        objectCount: Math.floor(getDeterministicValue(posterHash, 2, 40, 5)), // 5 to 45
      });
    }, 500); // Reduced delay as it's now deterministic
  });
};

// Calculates scores based on the simulated analysis data
export const calculateScores = (data: AnalysisData): Scores => {
  // Text Readability (0-40 points): Lower density is better.
  // We cap the effective density at 0.6 for scoring to avoid harsh penalties on very dense posters.
  const effectiveTextDensity = Math.min(data.textDensity, 0.6);
  const textReadability = (1 - (effectiveTextDensity / 0.6)) * 40;

  // Color Balance (0-30 points): Higher contrast is better.
  // We cap contrast at 12 for scoring, as anything beyond is excellent.
  const effectiveContrast = Math.min(data.colorContrast, 12);
  const colorBalance = (effectiveContrast / 12) * 30;

  // Layout Simplicity (0-30 points): Fewer objects is better.
  // We cap object count at 35 for scoring.
  const effectiveObjectCount = Math.max(0, data.objectCount - 5); // Allow a few objects for free
  const layoutSimplicity = (1 - Math.min(effectiveObjectCount, 30) / 30) * 30;

  const total = textReadability + colorBalance + layoutSimplicity;

  return {
    textReadability: Math.max(0, textReadability),
    colorBalance: Math.max(0, colorBalance),
    layoutSimplicity: Math.max(0, layoutSimplicity),
    total: Math.max(0, Math.min(100, total)),
  };
};