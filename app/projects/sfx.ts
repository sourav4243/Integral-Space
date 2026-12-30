"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Original sound design for the comic page, synthesized with the Web Audio API (no audio
// files): the web stretching, the page slapping down, the web letting go, and an optional
// night-city ambience (traffic rumble, wind, a far-off siren, the odd car horn).
// Nothing plays until the visitor clicks, as browsers require.

type City = { master: GainNode; stop: () => void };

function noiseBuffer(ctx: AudioContext, seconds: number, brown = false) {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        if (brown) {
            last = (last + 0.02 * white) / 1.02;
            data[i] = last * 3.5;
        } else {
            data[i] = white;
        }
    }
    return buffer;
}

function startCity(ac: AudioContext): City {
    const master = ac.createGain();
    master.gain.setValueAtTime(0.0001, ac.currentTime);
    master.gain.exponentialRampToValueAtTime(1, ac.currentTime + 2);
    master.connect(ac.destination);
    const sources: AudioScheduledSourceNode[] = [];
    const timers: number[] = [];

    // Distant traffic: low brown-noise rumble.
    const rumble = ac.createBufferSource();
    rumble.buffer = noiseBuffer(ac, 6, true);
    rumble.loop = true;
    const rumbleLp = ac.createBiquadFilter();
    rumbleLp.type = "lowpass";
    rumbleLp.frequency.value = 320;
    const rumbleGain = ac.createGain();
    rumbleGain.gain.value = 0.16;
    rumble.connect(rumbleLp).connect(rumbleGain).connect(master);
    rumble.start();
    sources.push(rumble);

    // Rooftop wind: band-passed noise whose pitch drifts slowly.
    const wind = ac.createBufferSource();
    wind.buffer = noiseBuffer(ac, 5);
    wind.loop = true;
    const windBp = ac.createBiquadFilter();
    windBp.type = "bandpass";
    windBp.Q.value = 0.9;
    windBp.frequency.value = 600;
    const windLfo = ac.createOscillator();
    windLfo.frequency.value = 0.07;
    const windDepth = ac.createGain();
    windDepth.gain.value = 300;
    windLfo.connect(windDepth).connect(windBp.frequency);
    const windGain = ac.createGain();
    windGain.gain.value = 0.035;
    wind.connect(windBp).connect(windGain).connect(master);
    wind.start();
    windLfo.start();
    sources.push(wind, windLfo);

    // A siren wailing somewhere across the city.
    const siren = () => {
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        osc.frequency.value = 780;
        const wail = ac.createOscillator();
        wail.type = "triangle";
        wail.frequency.value = 0.22;
        const wailDepth = ac.createGain();
        wailDepth.gain.value = 170;
        wail.connect(wailDepth).connect(osc.frequency);
        const lp = ac.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 1100;
        const pan = ac.createStereoPanner();
        pan.pan.setValueAtTime(Math.random() * 1.6 - 0.8, now);
        pan.pan.linearRampToValueAtTime(Math.random() * 1.6 - 0.8, now + 11);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.02, now + 3);
        g.gain.setValueAtTime(0.02, now + 6);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 11);
        osc.connect(lp).connect(pan).connect(g).connect(master);
        osc.start(now);
        wail.start(now);
        osc.stop(now + 11.2);
        wail.stop(now + 11.2);
        timers.push(window.setTimeout(siren, 20000 + Math.random() * 25000));
    };

    // The odd car horn down on the street.
    const horn = () => {
        const now = ac.currentTime;
        const lp = ac.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 900;
        const g = ac.createGain();
        const hold = Math.random() < 0.5 ? 0.18 : 0.42;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.012, now + 0.02);
        g.gain.setValueAtTime(0.012, now + hold);
        g.gain.exponentialRampToValueAtTime(0.0001, now + hold + 0.08);
        lp.connect(g).connect(master);
        for (const f of [392, 494]) {
            const o = ac.createOscillator();
            o.type = "square";
            o.frequency.value = f;
            o.connect(lp);
            o.start(now);
            o.stop(now + hold + 0.1);
        }
        timers.push(window.setTimeout(horn, 9000 + Math.random() * 20000));
    };

    timers.push(window.setTimeout(siren, 4000), window.setTimeout(horn, 7000));

    return {
        master,
        stop: () => {
            timers.forEach(clearTimeout);
            const end = ac.currentTime + 0.8;
            master.gain.cancelScheduledValues(ac.currentTime);
            master.gain.setValueAtTime(master.gain.value, ac.currentTime);
            master.gain.exponentialRampToValueAtTime(0.0001, end);
            sources.forEach(s => s.stop(end));
            window.setTimeout(() => master.disconnect(), 900);
        },
    };
}

export function useComicSfx() {
    const ctxRef = useRef<AudioContext | null>(null);
    const cityRef = useRef<City | null>(null);
    const [cityOn, setCityOn] = useState(false);

    const ctx = useCallback(() => {
        ctxRef.current ??= new AudioContext();
        if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
        return ctxRef.current;
    }, []);

    const safely = useCallback((play: (ac: AudioContext) => void) => {
        try {
            play(ctx());
        } catch {
            // No audio available: stay silent.
        }
    }, [ctx]);

    /** The web stretching taut as Spidey heaves. */
    const playStretch = useCallback((tension = 0.5) => safely(ac => {
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(70 + 50 * tension, now);
        osc.frequency.exponentialRampToValueAtTime(48 + 30 * tension, now + 0.4);
        const wobble = ac.createOscillator();
        wobble.frequency.value = 26;
        const wobbleDepth = ac.createGain();
        wobbleDepth.gain.value = 6;
        wobble.connect(wobbleDepth).connect(osc.frequency);
        const filter = ac.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 520;
        const gain = ac.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.09, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(filter).connect(gain).connect(ac.destination);
        osc.start(now);
        wobble.start(now);
        osc.stop(now + 0.45);
        wobble.stop(now + 0.45);
    }), [safely]);

    /** The comic page slapping into place. */
    const playSlap = useCallback(() => safely(ac => {
        const now = ac.currentTime;
        const noise = ac.createBufferSource();
        noise.buffer = noiseBuffer(ac, 0.12);
        const band = ac.createBiquadFilter();
        band.type = "bandpass";
        band.frequency.value = 1500;
        band.Q.value = 0.7;
        const ng = ac.createGain();
        ng.gain.setValueAtTime(0.22, now);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        noise.connect(band).connect(ng).connect(ac.destination);
        noise.start(now);

        const thump = ac.createOscillator();
        thump.frequency.setValueAtTime(120, now);
        thump.frequency.exponentialRampToValueAtTime(42, now + 0.16);
        const tg = ac.createGain();
        tg.gain.setValueAtTime(0.3, now);
        tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        thump.connect(tg).connect(ac.destination);
        thump.start(now);
        thump.stop(now + 0.22);
    }), [safely]);

    /** The web letting go. */
    const playSnap = useCallback(() => safely(ac => {
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1500, now);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.07);
        const gain = ac.createGain();
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        osc.connect(gain).connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }), [safely]);

    const toggleCity = useCallback(() => {
        if (cityRef.current) {
            cityRef.current.stop();
            cityRef.current = null;
            setCityOn(false);
            return;
        }
        try {
            cityRef.current = startCity(ctx());
            setCityOn(true);
        } catch {
            // No audio available.
        }
    }, [ctx]);

    useEffect(() => () => {
        cityRef.current?.stop();
        cityRef.current = null;
    }, []);

    return { playStretch, playSlap, playSnap, cityOn, toggleCity };
}
