"use client";

import { useRef, useCallback, useEffect } from "react";

// Thud and spider-sense are synthesized with the Web Audio API. Thwip uses a recorded mp3,
// downloaded and decoded once, then played from memory: this starts instantly and reliably on
// phones, where re-playing <audio> elements is often late or silent on the first tap.
// Playback starts only from a tap/click, to respect autoplay policies.

const THWIP_URL = "/projects-assets/web-shot-sound.mp3";

export function useSpideyAudio() {
  const ctxRef = useRef<AudioContext | null>(null);
  const thwipFileRef = useRef<Promise<ArrayBuffer | null> | null>(null);
  const thwipBufferRef = useRef<AudioBuffer | null>(null);

  // Download the sound as soon as the page loads (downloading needs no tap; playing does).
  useEffect(() => {
    thwipFileRef.current = fetch(THWIP_URL)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
  }, []);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  // THWIP - recorded web-shot sound. Each call plays a new source node, so fast taps overlap.
  const playThwip = useCallback(() => {
    try {
      // getCtx() runs inside the tap handler, which is what lets phones unlock audio.
      const ctx = getCtx();

      const play = (buffer: AudioBuffer) => {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.value = 0.8;
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start();
      };

      if (thwipBufferRef.current) {
        play(thwipBufferRef.current);
        return;
      }

      // First tap: decode the downloaded file (a few ms for this small clip), then play.
      thwipFileRef.current ??= fetch(THWIP_URL).then((res) => (res.ok ? res.arrayBuffer() : null)).catch(() => null);
      thwipFileRef.current
        .then((data) => (data ? ctx.decodeAudioData(data.slice(0)) : null))
        .then((buffer) => {
          if (!buffer) return;
          thwipBufferRef.current = buffer;
          play(buffer);
        })
        .catch(() => {
          // Decoding failed or audio unavailable — stay silent
        });
    } catch {
      // Audio context not available — silently fail
    }
  }, [getCtx]);

  // THUD — low frequency impact when card lands
  const playThud = useCallback(() => {
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.15);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);

      // Click transient
      const click = ctx.createOscillator();
      click.type = "square";
      click.frequency.setValueAtTime(150, now);

      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(0.2, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

      click.connect(clickGain);
      clickGain.connect(ctx.destination);
      click.start(now);
      click.stop(now + 0.05);
    } catch {
      // silently fail
    }
  }, [getCtx]);

  // SPIDER-SENSE — eerie high-frequency sweep (very quiet)
  const playSpiderSense = useCallback(() => {
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;

      // Two detuned oscillators for that unsettling shimmer
      for (const detune of [0, 15]) {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1800, now);
        osc.frequency.linearRampToValueAtTime(2400, now + 0.15);
        osc.frequency.linearRampToValueAtTime(1800, now + 0.3);
        osc.detune.value = detune;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
        gain.gain.linearRampToValueAtTime(0.06, now + 0.2);
        gain.gain.linearRampToValueAtTime(0, now + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch {
      // silently fail
    }
  }, [getCtx]);

  return { playThwip, playThud, playSpiderSense };
}
