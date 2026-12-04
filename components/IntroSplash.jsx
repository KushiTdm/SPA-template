"use client";
// IntroSplash.jsx — 8 s opening film that ends on the hero frame, then fades out.
// Autoplays muted (browser policy); the sound button unmutes on user gesture.
import { useEffect, useRef, useState } from "react";

const LABELS = {
  fr: { sound: "Activer le son", mute: "Couper le son", skip: "Passer" },
  en: { sound: "Sound on", mute: "Sound off", skip: "Skip" },
};

export function IntroSplash({ lang = "fr" }) {
  const [phase, setPhase] = useState("play"); // "play" | "out" | "gone"
  const [muted, setMuted] = useState(true);
  const videoRef = useRef(null);
  const startedRef = useRef(false);
  const L = LABELS[lang] || LABELS.fr;

  // play once per session; skip for reduced motion
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("loree-intro") === "1"; } catch (e) {}
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) setPhase("gone");
    else document.documentElement.classList.add("intro-playing"); // holds the page reveals
    return () => document.documentElement.classList.remove("intro-playing");
  }, []);

  // lock scroll while the film plays
  useEffect(() => {
    if (phase !== "play") return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = prev; };
  }, [phase]);

  const finish = () => {
    document.documentElement.classList.remove("intro-playing");
    window.dispatchEvent(new Event("intro-done")); // hero + sections now play their entrance
    setPhase((p) => (p === "play" ? "out" : p));
    try { sessionStorage.setItem("loree-intro", "1"); } catch (e) {}
    window.setTimeout(() => setPhase("gone"), 1400);
  };

  // make sure autoplay starts, and fade the audio over the last second
  useEffect(() => {
    const v = videoRef.current;
    if (v && phase === "play") { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  }, [phase]);

  // never trap the visitor: bail out if the film has not started within 5 s
  useEffect(() => {
    if (phase !== "play") return;
    const t = setTimeout(() => { if (!startedRef.current) finish(); }, 5000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const onTime = () => {
    const v = videoRef.current;
    if (!v || !v.duration || v.muted) return;
    const left = v.duration - v.currentTime;
    v.volume = left < 1 ? Math.max(0, left) : 1;
  };

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    v.volume = 1;
    setMuted(v.muted);
    if (v.paused) v.play().catch(() => {});
  };

  if (phase === "gone") return null;
  return (
    <div className={`intro-splash ${phase === "out" ? "is-out" : ""}`} role="presentation">
      <video ref={videoRef} className="intro-video" src="/video/intro.mp4" poster="/images/hero.jpg"
             autoPlay muted playsInline preload="auto"
             onPlaying={() => { startedRef.current = true; }} onTimeUpdate={onTime} onEnded={finish} onError={finish} />
      <div className="intro-controls">
        <button className="intro-btn" onClick={toggleSound}>{muted ? L.sound : L.mute}</button>
        <button className="intro-btn" onClick={finish}>{L.skip}</button>
      </div>
    </div>
  );
}
