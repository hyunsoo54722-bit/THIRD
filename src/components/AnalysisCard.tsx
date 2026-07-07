import React from "react";
import { Heart, Save } from "lucide-react";
import { AnalyzeResponse } from "../types";
import { motion } from "motion/react";

interface AnalysisCardProps {
  analysis: AnalyzeResponse | null;
  onSave: () => void;
  isSaving: boolean;
  hasSaved: boolean;
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({
  analysis,
  onSave,
  isSaving,
  hasSaved,
}) => {
  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-[#fdfaf6] border-2 border-dashed border-[#e6dfd3] rounded-2xl text-center h-full min-h-[220px]">
        <Heart className="text-[#e85a4f]/40 w-12 h-12 mb-3 animate-pulse" />
        <p className="text-gray-500 font-school text-base leading-relaxed max-w-xs">
          왼쪽 카메라에서 신나는 카운트다운과 함께 사진을 찍어주세요! AI가 소중한 마음 상태를 분석해드려요.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border-4 border-[#FEF3C7] p-8 rounded-[32px] shadow-xl relative overflow-hidden flex flex-col justify-between h-full"
    >
      {/* Tape decoration at the top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-28 h-7 bg-yellow-100/80 border border-yellow-200/50 rotate-1 select-none flex items-center justify-center shadow-sm">
        <span className="text-xs text-yellow-700/80 font-bold tracking-widest font-school">AI REPORT</span>
      </div>

      <div className="pt-4 flex flex-col items-center">
        {/* Large Emoji Accent */}
        <motion.div
          initial={{ scale: 0.5 }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-7xl mb-4 select-none filter drop-shadow-md"
        >
          {analysis.emotionEmoji}
        </motion.div>

        {/* Emotion Title / Key Phrase */}
        <h3 className="text-2xl font-bold text-orange-600 mb-4 text-center font-school bg-orange-50 px-5 py-1.5 rounded-full border border-orange-100 shadow-sm">
          {analysis.detectedExpression}
        </h3>

        {/* Yellow-themed analysis description block matching the design HTML */}
        <div className="w-full bg-amber-50/75 p-5 rounded-2xl border-l-4 border-yellow-400 shadow-sm mb-4 relative">
          <p className="text-[#4A3F35] font-school text-xl leading-relaxed relative z-10 whitespace-pre-wrap">
            {analysis.analysisText}
          </p>
        </div>
      </div>

      {/* Action / Save controls */}
      <div className="flex flex-col items-center w-full mt-2">
        {!hasSaved ? (
          <button
            onClick={onSave}
            disabled={isSaving}
            id="btn_save_entry"
            className="w-full flex items-center justify-center gap-2 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl font-school text-lg transition duration-150 active:scale-95 disabled:bg-gray-400"
          >
            <Save size={20} />
            {isSaving ? "다이어리에 차곡차곡 저장 중..." : "오늘의 감정 기록 저장하기"}
          </button>
        ) : (
          <div className="w-full text-center py-4 px-4 bg-emerald-50 border-2 border-emerald-100 text-emerald-800 font-bold rounded-2xl font-school text-lg flex items-center justify-center gap-1.5 animate-fade-in shadow-sm">
            <span>✨</span> 마음 일기장에 안전하게 기록되었어요!
          </div>
        )}
      </div>
    </motion.div>
  );
};
