import React, { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, Upload, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CameraWorkspaceProps {
  onCapture: (base64Image: string) => void;
  capturedImage: string | null;
  onReset: () => void;
  isAnalyzing: boolean;
}

export const CameraWorkspace: React.FC<CameraWorkspaceProps> = ({
  onCapture,
  capturedImage,
  onReset,
  isAnalyzing,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cameraState, setCameraState] = useState<"inactive" | "active" | "countdown">("inactive");
  const [countdownNum, setCountdownNum] = useState<number>(3);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Initialize camera stream
  const startCamera = async () => {
    setErrorMsg(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraState("active");
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setErrorMsg(
        "카메라를 직접 켤 수 없어요. 아래의 [사진 올리기 📁] 버튼을 누르거나 여기에 이미지 파일을 드래그해 놓아보세요!"
      );
      setCameraState("inactive");
    }
  };

  // Stop camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (cameraState !== "countdown") {
      setCameraState("inactive");
    }
  };

  // Auto start camera on load if not captured
  useEffect(() => {
    if (!capturedImage && !isAnalyzing) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [capturedImage, isAnalyzing]);

  // Handle countdown logic
  const handleStartCountdown = () => {
    if (cameraState !== "active") return;
    setCameraState("countdown");
    setCountdownNum(3);
  };

  useEffect(() => {
    if (cameraState !== "countdown") return;

    if (countdownNum > 0) {
      const timer = setTimeout(() => {
        setCountdownNum((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Capture the frame!
      capturePhoto();
    }
  }, [countdownNum, cameraState]);

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        // Mirrored drawing: Flip the context horizontally before drawing
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      }

      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      stopCamera();
      onCapture(dataUrl);
      setCameraState("inactive");
    } catch (err) {
      console.error("Capture failed:", err);
      setErrorMsg("사진을 찍는 도중 오류가 발생했습니다.");
      setCameraState("active");
    }
  };

  // Handle uploaded file (image upload)
  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("이미지 파일만 업로드할 수 있어요!");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") {
        stopCamera();
        onCapture(result);
        setCameraState("inactive");
      }
    };
    reader.onerror = () => {
      alert("이미지를 읽어오는데 실패했습니다.");
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // Drag and drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!capturedImage && !isAnalyzing) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (capturedImage || isAnalyzing) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Polaroid Frame Container with Drag and Drop listeners */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative w-full max-w-md bg-white p-5 pb-12 rounded-[32px] shadow-2xl border-8 flex flex-col items-center transition-all duration-300 ${
          isDragging ? "border-yellow-400 scale-[1.02]" : "border-white"
        }`}
      >
        
        {/* Photo Viewport with custom border */}
        <div className="relative w-full aspect-4/3 bg-[#f3f4f6] rounded-[24px] overflow-hidden border-4 border-[#fef3c7] flex items-center justify-center shadow-inner">
          
          {/* Active Camera Feed */}
          {!capturedImage && !isAnalyzing && (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }} // Mirror mode for preview
              />

              {/* LIVE REC & MIRROR Badge */}
              <div className="absolute top-4 left-4 z-20 flex gap-1.5 pointer-events-none">
                <span className="bg-[#e85a4f] text-white text-[10px] px-2.5 py-1 rounded-full font-bold animate-pulse tracking-wider">LIVE REC</span>
                <span className="bg-black/50 text-white text-[10px] px-2.5 py-1 rounded-full font-bold tracking-wider">MIRROR</span>
              </div>

              {/* Countdown overlay */}
              <AnimatePresence mode="wait">
                {cameraState === "countdown" && countdownNum > 0 && (
                  <motion.div
                    key={countdownNum}
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1.2, opacity: 1 }}
                    exit={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    className="absolute inset-0 flex items-center justify-center bg-black/25 z-10"
                  >
                    <span className="text-white text-9xl font-bold font-school select-none filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
                      {countdownNum}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Captured Image Preview */}
          {capturedImage && (
            <div className="relative w-full h-full">
              <img
                src={capturedImage}
                alt="Captured"
                className="w-full h-full object-cover animate-fade-in"
              />
              <div className="absolute top-4 left-4 z-20 flex gap-1.5 pointer-events-none">
                <span className="bg-yellow-400 text-[#4a3f35] text-[10px] px-2.5 py-1 rounded-full font-bold tracking-wider shadow-sm">CAPTURED</span>
              </div>
            </div>
          )}

          {/* Loading state during analysis */}
          {isAnalyzing && (
            <div className="absolute inset-0 bg-[#fffdf9] flex flex-col items-center justify-center p-6 text-center z-20">
              <motion.div
                animate={{
                  scale: [1, 1.15, 1],
                  rotate: [0, 8, -8, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.5,
                  ease: "easeInOut",
                }}
                className="text-7xl mb-4 select-none"
              >
                🧐
              </motion.div>
              <h3 className="text-xl font-bold text-orange-500 mb-2 font-school">
                마음 카메라 분석 중...
              </h3>
              <p className="text-base text-[#7c6f62] font-school max-w-xs leading-relaxed">
                우리 친구의 멋진 표정과 따뜻한 몸짓을 마음 카메라가 소중히 관찰하고 있어요!
              </p>
            </div>
          )}

          {/* Drag over overlay hint */}
          {isDragging && (
            <div className="absolute inset-0 bg-yellow-400/90 flex flex-col items-center justify-center p-6 text-center z-30 pointer-events-none border-4 border-dashed border-white m-2 rounded-2xl animate-fade-in">
              <span className="text-6xl mb-3 animate-bounce">🎈</span>
              <h3 className="text-2xl font-bold text-yellow-950 font-school">
                여기에 쏙 놓아주세요!
              </h3>
              <p className="text-base text-yellow-900 font-school mt-1">
                친구의 멋진 마음 사진을 분석해 드려요 ✨
              </p>
            </div>
          )}

          {/* Error fallback */}
          {errorMsg && !capturedImage && (
            <div className="absolute inset-0 bg-amber-50 p-6 flex flex-col items-center justify-center text-center z-10">
              <span className="text-4xl mb-3">📁</span>
              <p className="text-base font-bold text-amber-900 mb-4 font-school leading-relaxed max-w-xs">
                {errorMsg}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={startCamera}
                  className="px-4 py-2 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-bold rounded-full text-sm font-school transition"
                >
                  카메라 다시 켜기
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full text-sm font-school transition shadow-sm"
                >
                  사진 파일 선택하기
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Polaroid bottom border content with yellow star accent */}
        <div className="mt-5 flex flex-col items-center text-center w-full">
          <div className="h-1.5 w-12 bg-yellow-200 rounded-full mb-3" />
          <span className="text-xs text-yellow-600 font-bold tracking-widest select-none font-school">
            ✨ HEART & SMILE • MIND CAMERA ✨
          </span>
        </div>
      </div>

      {/* Hidden file input for uploads */}
      <input
        ref={fileInputRef}
        id="upload-photo-file-input"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Control Buttons under Polaroid */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full max-w-md justify-center items-center">
        {!capturedImage && !isAnalyzing && (
          <>
            {cameraState === "active" && (
              <button
                onClick={handleStartCountdown}
                id="btn_capture_countdown"
                className="flex-1 flex items-center justify-center gap-2.5 px-6 py-4 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white text-lg font-bold rounded-full shadow-lg font-school transition-all duration-200 w-full animate-pulse"
              >
                <Camera size={20} />
                찰칵! 3초 카운트다운 ⏱️
              </button>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              id="btn_upload_photo"
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-bold rounded-full shadow-md text-base font-school cursor-pointer transition duration-150 active:scale-95 w-full"
            >
              <Upload size={18} className="text-yellow-700" />
              사진 파일 올리기 📁
            </button>
          </>
        )}

        {capturedImage && !isAnalyzing && (
          <button
            onClick={onReset}
            id="btn_retake_photo"
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-bold rounded-full shadow-md text-base font-school transition duration-150 active:scale-95"
          >
            <RefreshCw size={18} className="text-yellow-700" />
            다시 찍기 / 다른 사진 올리기 🔄
          </button>
        )}
      </div>
    </div>
  );
};
