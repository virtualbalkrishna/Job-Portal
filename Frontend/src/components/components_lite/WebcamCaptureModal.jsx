import React, { useRef, useState, useEffect } from "react";
import { X, Camera, RefreshCw, ShieldAlert, Sparkles } from "lucide-react";

/**
 * WebcamCaptureModal
 *
 * FIX: Always keep the <video> in the DOM so videoRef.current is stable.
 * After getUserMedia resolves, videoRef.current is guaranteed to exist and
 * we can directly assign srcObject with no race condition.
 */
export default function WebcamCaptureModal({
  isOpen,
  onClose,
  onCapture,
  title = "Face Recognition Scanner",
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [status, setStatus]   = useState("idle");   // "idle" | "loading" | "ready" | "error" | "scanning"
  const [errorMsg, setErrorMsg] = useState("");

  // ── Start/stop camera when the modal opens/closes ──────────────────────────
  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
      setStatus("idle");
    }
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const startCamera = async () => {
    setStatus("loading");
    setErrorMsg("");
    try {
      // Stop any existing stream first
      stopCamera();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false,
      });

      streamRef.current = stream;

      // At this point the <video> element is always in the DOM, so this is safe:
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().catch(console.error);
          setStatus("ready");
        };
      }
    } catch (err) {
      console.error("Camera error:", err);
      setErrorMsg(
        err.name === "NotAllowedError"
          ? "Camera permission was denied. Please allow camera access in your browser settings."
          : `Camera error: ${err.message}`
      );
      setStatus("error");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const handleCapture = () => {
    if (!videoRef.current || status !== "ready") return;

    setStatus("scanning");

    const video   = videoRef.current;
    const canvas  = document.createElement("canvas");
    canvas.width  = 480;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");

    // Crop to a center square so the circular mask aligns correctly
    const vw = video.videoWidth  || 640;
    const vh = video.videoHeight || 480;
    const side = Math.min(vw, vh);
    const sx   = (vw - side) / 2;
    const sy   = (vh - side) / 2;
    ctx.drawImage(video, sx, sy, side, side, 0, 0, 480, 480);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);

    setTimeout(() => {
      onCapture(dataUrl);
      setStatus("idle");
      onClose();
    }, 1200);
  };

  // Don't unmount — keep the <video> stable so the ref never goes stale
  // Just hide the whole overlay with CSS when closed
  return (
    <div
      style={{ display: isOpen ? "flex" : "none" }}
      className="fixed inset-0 z-[9999] items-center justify-center bg-black/80 backdrop-blur-sm"
    >
      {/* ── Modal card ──────────────────────────────────────────────────────── */}
      <div className="relative w-full max-w-md rounded-3xl bg-gray-950 border border-gray-800 shadow-2xl overflow-hidden text-white">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse inline-block" />
            <h3 className="font-bold text-lg text-gray-100">{title}</h3>
          </div>
          <button
            onClick={onClose}
            disabled={status === "scanning"}
            className="text-gray-400 hover:text-white p-1.5 hover:bg-gray-800 rounded-lg transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Camera viewport */}
        <div className="relative mx-6 mt-5 mb-1 rounded-2xl overflow-hidden bg-black" style={{ aspectRatio: "1 / 1" }}>

          {/* ── THE VIDEO — always in DOM, always has a stable ref ── */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
            style={{ transform: "scaleX(-1)" }}  /* mirror so it feels like selfie */
          />

          {/* Loading overlay */}
          {status === "loading" && (
            <div className="absolute inset-0 z-10 bg-gray-950 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="h-8 w-8 text-blue-500 animate-spin" />
              <p className="text-sm text-gray-400">Activating camera…</p>
            </div>
          )}

          {/* Error overlay */}
          {status === "error" && (
            <div className="absolute inset-0 z-10 bg-gray-950 flex flex-col items-center justify-center gap-4 px-8 text-center">
              <div className="p-3 bg-red-950/50 rounded-full border border-red-500/30">
                <ShieldAlert className="h-8 w-8 text-red-500" />
              </div>
              <p className="text-sm text-gray-300">{errorMsg}</p>
              <button
                onClick={startCamera}
                className="px-4 py-2 text-xs font-semibold bg-gray-800 hover:bg-gray-700 rounded-xl transition"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Idle overlay (closed but not unmounted) */}
          {status === "idle" && (
            <div className="absolute inset-0 z-10 bg-gray-950" />
          )}

          {/* Scanning animation overlay */}
          {status === "scanning" && (
            <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
              <Sparkles className="h-10 w-10 text-blue-400 animate-pulse" />
              <p className="text-sm font-semibold text-blue-300 animate-pulse tracking-wide">
                Analyzing biometric signature…
              </p>
              <p className="text-xs text-gray-400">Verifying facial descriptors</p>
            </div>
          )}

          {/* HUD overlays — visible when camera is live */}
          {(status === "ready" || status === "scanning") && (
            <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
              {/* Outer spinning dashed ring */}
              <div
                className="w-60 h-60 rounded-full border-2 border-dashed border-blue-500/30"
                style={{ animation: "webcamSpin 30s linear infinite" }}
              />
              {/* Static inner ring */}
              <div className="absolute w-56 h-56 rounded-full border border-blue-400/40" />
              {/* Face target ring */}
              <div className="absolute w-48 h-48 rounded-full border-2 border-blue-500">
                <div className="w-full h-full rounded-full bg-blue-500/5 animate-pulse" />
              </div>
              {/* Scan line */}
              <div
                className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent"
                style={{
                  boxShadow: "0 0 8px #3b82f6",
                  animation: "webcamScan 2.5s ease-in-out infinite",
                }}
              />
              {/* Corner brackets */}
              <div className="absolute top-6 left-6 w-6 h-6 border-t-2 border-l-2 border-blue-500 rounded-tl-md" />
              <div className="absolute top-6 right-6 w-6 h-6 border-t-2 border-r-2 border-blue-500 rounded-tr-md" />
              <div className="absolute bottom-6 left-6 w-6 h-6 border-b-2 border-l-2 border-blue-500 rounded-bl-md" />
              <div className="absolute bottom-6 right-6 w-6 h-6 border-b-2 border-r-2 border-blue-500 rounded-br-md" />
            </div>
          )}
        </div>

        {/* Hint text */}
        {status === "ready" && (
          <p className="text-center text-xs text-gray-500 mt-3 px-6">
            Position your face inside the circle, then click <strong className="text-blue-400">Capture</strong>
          </p>
        )}

        {/* Footer buttons */}
        <div className="flex gap-3 px-6 py-5">
          <button
            onClick={onClose}
            disabled={status === "scanning"}
            className="flex-1 py-3 rounded-2xl text-sm font-semibold bg-gray-900 border border-gray-700 text-gray-300 hover:text-white hover:bg-gray-800 transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleCapture}
            disabled={status !== "ready"}
            className="flex-1 py-3 rounded-2xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40 transition hover:-translate-y-0.5 disabled:opacity-50 disabled:translate-y-0 disabled:cursor-not-allowed"
          >
            <Camera className="h-4 w-4" />
            {status === "scanning" ? "Analyzing…" : "Capture"}
          </button>
        </div>
      </div>

      {/* Keyframe definitions */}
      <style>{`
        @keyframes webcamSpin {
          from { transform: rotate(0deg);   }
          to   { transform: rotate(360deg); }
        }
        @keyframes webcamScan {
          0%, 100% { top: 15%; }
          50%      { top: 85%; }
        }
      `}</style>
    </div>
  );
}
