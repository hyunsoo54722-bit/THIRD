export interface SavedRecord {
  id: string;
  photoUrl: string; // base64 data URL
  analysisText: string; // The text starting with "우리 친구, "
  emotionEmoji: string; // E.g., "😊", "💖", "😎"
  detectedExpression: string; // brief category (e.g. "눈부신 윙크와 브이 포즈")
  timestamp: number;
  dateStr: string; // formatted date
}

export interface AnalyzeResponse {
  analysisText: string;
  emotionEmoji: string;
  detectedExpression: string;
}
