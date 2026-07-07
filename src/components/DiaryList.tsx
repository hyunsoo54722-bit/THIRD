import React, { useState } from "react";
import { BookOpen, Calendar, Trash2, X } from "lucide-react";
import { SavedRecord } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface DiaryListProps {
  records: SavedRecord[];
  onDelete: (id: string) => void;
}

export const DiaryList: React.FC<DiaryListProps> = ({ records, onDelete }) => {
  const [selectedRecord, setSelectedRecord] = useState<SavedRecord | null>(null);

  return (
    <div className="w-full bg-white/95 backdrop-blur-md p-8 rounded-[32px] border-4 border-[#FEF3C7] shadow-xl mt-8">
      <div className="flex items-center gap-3 border-b-2 border-dashed border-amber-100 pb-4 mb-6">
        <div className="bg-yellow-100 p-3 rounded-2xl border border-yellow-200">
          <BookOpen className="text-orange-500 w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#4A3F35] font-school">우리의 마음 보관소 📖</h2>
          <p className="text-sm text-[#7c6f62] font-school">그동안 모아둔 친구의 소중한 감정 조각들이에요</p>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center text-[#7c6f62]">
          <span className="text-6xl mb-3">🎞️</span>
          <p className="font-school text-lg leading-relaxed">
            아직 저장된 마음 기록이 없어요.<br />첫 사진을 찍고 감정을 기록해 일기장을 채워보세요!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {records.map((record) => (
              <motion.div
                key={record.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileHover={{ y: -6, rotate: 1 }}
                className="bg-white p-3 rounded-[24px] shadow-md border-4 border-white hover:border-yellow-200 flex flex-col cursor-pointer transition relative group"
                onClick={() => setSelectedRecord(record)}
              >
                {/* Mirror Captured Image Viewport */}
                <div className="w-full aspect-square bg-gray-50 rounded-[18px] overflow-hidden mb-3 border border-gray-100">
                  <img src={record.photoUrl} alt="Polaroid Memory" className="w-full h-full object-cover" />
                </div>

                {/* Polaroid bottom metadata */}
                <div className="flex items-center justify-between mt-1">
                  <span className="text-2xl select-none">{record.emotionEmoji}</span>
                  <span className="text-xs text-[#7c6f62] font-semibold flex items-center gap-0.5 font-school">
                    <Calendar size={12} className="text-orange-400" />
                    {record.dateStr}
                  </span>
                </div>
                
                <h4 className="text-sm font-bold text-[#4A3F35] font-school mt-2 truncate w-full">
                  {record.detectedExpression}
                </h4>

                {/* Delete overlay button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm("이 예쁜 마음 기록을 삭제하시겠어요?")) {
                      onDelete(record.id);
                    }
                  }}
                  className="absolute top-2 right-2 bg-black/60 hover:bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition z-10 shadow-sm"
                  title="삭제하기"
                >
                  <Trash2 size={12} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Detail Expansion Modal */}
      <AnimatePresence>
        {selectedRecord && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-6 max-w-lg w-full shadow-2xl relative border-4 border-[#FEF3C7]"
            >
              <button
                onClick={() => setSelectedRecord(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 transition"
              >
                <X size={20} />
              </button>

              <div className="flex flex-col items-center">
                <span className="text-xs text-gray-400 font-mono tracking-widest mb-2 flex items-center gap-1">
                  <Calendar size={12} />
                  {selectedRecord.dateStr}의 기록
                </span>

                {/* Image */}
                <div className="w-full max-w-sm aspect-4/3 rounded-[24px] overflow-hidden shadow-md border-4 border-white mb-6 bg-gray-50">
                  <img src={selectedRecord.photoUrl} alt="Memory Detail" className="w-full h-full object-cover" />
                </div>

                {/* Emoji Indicator */}
                <span className="text-6xl mb-2 select-none filter drop-shadow-sm">{selectedRecord.emotionEmoji}</span>
                
                {/* Title */}
                <h3 className="text-2xl font-bold text-orange-600 mb-4 font-school bg-orange-50 px-5 py-1.5 rounded-full border border-orange-100 shadow-sm">
                  {selectedRecord.detectedExpression}
                </h3>

                {/* Message Box */}
                <div className="w-full bg-amber-50/70 border-2 border-yellow-200/50 p-5 rounded-2xl relative shadow-inner">
                  <p className="text-[#4A3F35] font-school text-xl leading-relaxed relative z-10 whitespace-pre-wrap">
                    {selectedRecord.analysisText}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
