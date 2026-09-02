"use client";

import { useEffect, useRef, useState } from "react";

export function VideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const playVideo = () => {
      const promise = video.play();
      if (promise !== undefined) {
        promise
          .then(() => setVideoLoaded(true))
          .catch(() => {
            // Autoplay policy or interaction needed
            setVideoLoaded(false);
          });
      }
    };

    video.addEventListener("loadeddata", playVideo);
    playVideo();

    return () => {
      video.removeEventListener("loadeddata", playVideo);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#070a08]"
    >
      {/* ── 1. Video Element Fullscreen Cover ── */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
          videoLoaded ? "opacity-90" : "opacity-0"
        }`}
      >
        <source src="/videos/firefighters-login.mp4.mp4" type="video/mp4" />
        <source src="/videos/firefighters-login.mp4" type="video/mp4" />
      </video>

      {/* ── 2. Fallback atmosférico si el video aún está cargando ── */}
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${
          videoLoaded ? "opacity-30" : "opacity-100"
        }`}
        style={{
          background: `
            radial-gradient(circle at 30% 30%, rgba(200, 16, 46, 0.22) 0%, transparent 60%),
            radial-gradient(circle at 80% 70%, rgba(245, 158, 11, 0.15) 0%, transparent 50%),
            #0a0e0c
          `,
        }}
      />

      {/* ── 3. Overlays Cinemáticos de Integración ── */}
      {/* Overlay direccional: oscuro en la derecha (donde va el login) y más visible a la izquierda */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(90deg, rgba(7, 10, 8, 0.40) 0%, rgba(7, 10, 8, 0.65) 50%, rgba(5, 7, 6, 0.92) 100%),
            linear-gradient(180deg, rgba(5, 7, 6, 0.70) 0%, transparent 20%, transparent 75%, rgba(5, 7, 6, 0.90) 100%)
          `,
        }}
      />

      {/* Viñeta perimetral de cine */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: "inset 0 0 100px rgba(0, 0, 0, 0.85)",
        }}
      />

      {/* Rejilla sutil de HUD / Sala de Operaciones */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );
}
