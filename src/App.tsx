import { useEffect, useState } from "react";
import { CameraWorkspace } from "./components/CameraWorkspace";
import { AnalysisCard } from "./components/AnalysisCard";
import { DiaryList } from "./components/DiaryList";
import { AnalyzeResponse, SavedRecord } from "./types";
import { Camera, Heart } from "lucide-react";

export default function App() {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeResponse | null>(null);
  const [savedRecords, setSavedRecords] = useState<SavedRecord[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load saved records from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("mind_camera_records");
      if (saved) {
        setSavedRecords(JSON.parse(saved));
      }
    } catch (err) {
      console.error("Failed to load records from localStorage:", err);
    }
  }, []);

  // Capture callback: triggers API analysis automatically
  const handleCapture = async (base64Image: string) => {
    setCapturedImage(base64Image);
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setHasSaved(false);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Image }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "마음 분석에 실패했습니다.");
      }

      const data: AnalyzeResponse = await response.json();
      setAnalysisResult(data);
    } catch (err: any) {
      console.error("Analysis request error:", err);
      setErrorMsg(err?.message || "서버와 연결이 원활하지 않거나 마음을 들여다보지 못했어요. 다시 찍어주세요!");
      // Reset captured image so they can retry
      setCapturedImage(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Save the current photo card to local list
  const handleSave = () => {
    if (!capturedImage || !analysisResult) return;
    setIsSaving(true);

    try {
      const now = new Date();
      // Format: YYYY. MM. DD.
      const dateStr = `${now.getFullYear()}. ${String(now.getMonth() + 1).padStart(2, "0")}. ${String(now.getDate()).padStart(2, "0")}.`;

      const newRecord: SavedRecord = {
        id: String(Date.now()),
        photoUrl: capturedImage,
        analysisText: analysisResult.analysisText,
        emotionEmoji: analysisResult.emotionEmoji,
        detectedExpression: analysisResult.detectedExpression,
        timestamp: Date.now(),
        dateStr,
      };

      const updatedRecords = [newRecord, ...savedRecords];
      setSavedRecords(updatedRecords);
      localStorage.setItem("mind_camera_records", JSON.stringify(updatedRecords));
      setHasSaved(true);
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setIsSaving(false);
    }
  };

  // Delete a memory from local storage
  const handleDelete = (id: string) => {
    const updated = savedRecords.filter((record) => record.id !== id);
    setSavedRecords(updated);
    localStorage.setItem("mind_camera_records", JSON.stringify(updated));
  };

  // Reset to capture another photo
  const handleReset = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
    setHasSaved(false);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 relative overflow-x-hidden selection:bg-yellow-200 selection:text-orange-600">
      
      {/* Background illustration / pattern subtle backing */}
      <div className="absolute top-0 left-0 w-full h-80 bg-gradient-to-b from-yellow-100/30 to-transparent pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto flex flex-col gap-8">
        
        {/* App Title & Cute Subtitle Banner */}
        <header className="text-center flex flex-col items-center mt-4">
          <h1 className="text-5xl sm:text-6xl font-extrabold text-[#4A3F35] font-school tracking-tight drop-shadow-sm">
            마음 사진기 📸
          </h1>
          
          <p className="mt-3 text-lg sm:text-xl text-[#7c6f62] max-w-2xl font-school leading-relaxed">
            거울 속 내 모습을 가만히 들여다보며 신나는 카운트다운과 함께 사진을 찍어보세요!<br />
            따뜻한 인공지능이 친구의 표정과 몸짓을 분석해 특별한 오늘 하루의 마음을 보살펴 드립니다.
          </p>

          {/* User Requested Custom Album Reference Styled As Card matching the Vibrant Palette Theme */}
          <div className="mt-6 flex flex-col sm:flex-row items-center gap-4 bg-white/95 border-4 border-[#FEF3C7] p-5 rounded-[28px] max-w-xl shadow-xl">
            <div className="w-18 h-18 rounded-2xl overflow-hidden bg-orange-50 flex-shrink-0 flex items-center justify-center border-2 border-yellow-200">
              <img 
                src="https://i.imgur.com/qix8Gmj.png" 
                alt="Family Cover" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="text-left">
              <span className="text-xs text-orange-500 font-bold font-school tracking-wider">★ 마음 사진기의 행복 테마</span>
              <h4 className="text-lg font-bold text-[#4A3F35] font-school mt-0.5">"우리는 따뜻한 가족이자 소중한 친구들"</h4>
              <p className="text-sm text-[#7c6f62] font-school leading-relaxed">
                함께 웃고 응원하는 행복을 담은 아름다운 테마와 폰트가 적용되어 있습니다. 오늘의 밝은 웃음을 영원히 기억해보세요!
              </p>
            </div>
          </div>
        </header>

        {/* Main interactive grid containing Camera and AI analysis */}
        <main className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch mt-4">
          
          {/* Left panel: Polaroid Camera Capture viewport */}
          <section className="md:col-span-6 lg:col-span-5 flex flex-col items-center">
            <div className="w-full">
              <h3 className="text-xl font-bold text-[#4A3F35] font-school mb-3 flex items-center gap-2 px-1">
                <Camera size={20} className="text-orange-500" />
                여기를 보고 표정을 지어봐요
              </h3>
              <CameraWorkspace
                onCapture={handleCapture}
                capturedImage={capturedImage}
                onReset={handleReset}
                isAnalyzing={isAnalyzing}
              />
            </div>
          </section>

          {/* Right panel: Live / Saved AI Emotion Counselor Analysis */}
          <section className="md:col-span-6 lg:col-span-7 flex flex-col">
            <h3 className="text-xl font-bold text-[#4A3F35] font-school mb-3 flex items-center gap-2 px-1">
              <Heart size={20} className="text-orange-500" />
              오늘 나의 마음 분석 결과
            </h3>
            
            <div className="flex-1">
              <AnalysisCard
                analysis={analysisResult}
                onSave={handleSave}
                isSaving={isSaving}
                hasSaved={hasSaved}
              />
            </div>

            {/* Error messaging within workspace layout */}
            {errorMsg && (
              <div className="mt-4 p-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-2xl font-school text-base leading-relaxed">
                <strong className="block text-red-800 font-bold mb-1">앗, 마음 분석 중 문제가 생겼어요:</strong>
                {errorMsg}
              </div>
            )}
          </section>
        </main>

        {/* Gallery Section: The Saved Record Notebook */}
        <section className="w-full mt-4">
          <DiaryList records={savedRecords} onDelete={handleDelete} />
        </section>

        {/* Footnote decoration */}
        <footer className="text-center text-sm text-[#7c6f62]/60 py-8 font-school select-none">
          마음 사진기 • Designed with warm emotions © 2026
        </footer>
      </div>
    </div>
  );
}
