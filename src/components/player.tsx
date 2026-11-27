"use client";

import { useEffect, useRef, useState } from "react";
import { getMode, subscribeMode } from "@/lib/mode";
import { stage } from "@/lib/stage";

/**
 * The transport in the corner of the dashboard (after the record-label player on
 * primal-instinct.net). Each "track" is one movement of the Sotto roadmap, played as a slow,
 * quiet drone synthesised in the browser with Web Audio: no audio files, nothing downloaded.
 *
 * The voice changes the sound as well as the page: Aloud opens the filter up, Hushed closes it
 * down to a murmur. Nothing plays until the visitor presses play (browsers require it anyway).
 *
 * While it plays, an analyser measures the loudness: it drives the little level meter here, the
 * coin's light (stage.level), and the playhead on the staff across the deck (--play on <html>).
 */

type Track = { title: string; notes: number[]; length: number };

const TRACKS: Track[] = [
  { title: "I. Two voices", notes: [110, 164.81, 220, 277.18], length: 252 },
  { title: "II. Solana tempo", notes: [98, 146.83, 196, 246.94], length: 201 },
  { title: "III. View keys", notes: [87.31, 130.81, 174.61, 220], length: 233 },
  { title: "IV. Self-custody", notes: [73.42, 110, 146.83, 185], length: 274 },
  { title: "V. Know before you send", notes: [82.41, 123.47, 164.81, 207.65], length: 189 },
  { title: "VI. Ensemble", notes: [65.41, 98, 130.81, 164.81], length: 295 },
];

const CUTOFF = { aloud: 2600, hushed: 480 };
const VOLUME = 0.05;

const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type Voice = { gain: GainNode; oscillators: OscillatorNode[] };

export function Player() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const audio = useRef<{ ctx: AudioContext; master: GainNode; filter: BiquadFilterNode; analyser: AnalyserNode; voice: Voice | null } | null>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const startedAt = useRef(0);

  /** Builds one chord: two slightly detuned oscillators per note, each breathing on its own LFO. */
  function chord(track: Track): Voice {
    const { ctx, filter } = audio.current!;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(filter);
    const oscillators: OscillatorNode[] = [];
    track.notes.forEach((freq, i) => {
      for (const detune of [-6, 5]) {
        const osc = ctx.createOscillator();
        osc.type = i === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        osc.detune.value = detune;
        const amp = ctx.createGain();
        amp.gain.value = i === 0 ? 0.5 : 0.22;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.05 + i * 0.03 + Math.random() * 0.02;
        const depth = ctx.createGain();
        depth.gain.value = amp.gain.value * 0.6;
        lfo.connect(depth).connect(amp.gain);
        osc.connect(amp).connect(gain);
        osc.start();
        lfo.start();
        oscillators.push(osc, lfo);
      }
    });
    gain.gain.setTargetAtTime(1, ctx.currentTime, 1.2);
    return { gain, oscillators };
  }

  function release(voice: Voice | null) {
    if (!voice || !audio.current) return;
    const { ctx } = audio.current;
    voice.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.6);
    voice.oscillators.forEach((o) => o.stop(ctx.currentTime + 3));
  }

  function load(i: number) {
    const next = (i + TRACKS.length) % TRACKS.length;
    setIndex(next);
    setElapsed(0);
    if (audio.current && playing) {
      release(audio.current.voice);
      audio.current.voice = chord(TRACKS[next]);
      startedAt.current = audio.current.ctx.currentTime;
    }
  }

  async function toggle() {
    if (!audio.current) {
      const ctx = new AudioContext();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = CUTOFF[getMode()];
      filter.Q.value = 0.8;
      const master = ctx.createGain();
      master.gain.value = VOLUME;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      filter.connect(analyser);
      filter.connect(master).connect(ctx.destination);
      audio.current = { ctx, master, filter, analyser, voice: null };
    }
    const a = audio.current;
    if (playing) {
      release(a.voice);
      a.voice = null;
      setPlaying(false);
      return;
    }
    await a.ctx.resume();
    a.voice = chord(TRACKS[index]);
    startedAt.current = a.ctx.currentTime - elapsed;
    setPlaying(true);
  }

  // The clock, and moving on to the next movement when one ends.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const a = audio.current;
      if (!a) return;
      const t = a.ctx.currentTime - startedAt.current;
      if (t >= TRACKS[index].length) load(index + 1);
      else setElapsed(t);
    }, 250);
    return () => clearInterval(id);
  });

  // Loudness → meter, coin light and playhead, every frame while playing.
  useEffect(() => {
    const root = document.documentElement;
    if (!playing) {
      stage.level = 0;
      meter.current?.style.setProperty("--lv", "0");
      delete root.dataset.playing;
      return;
    }
    root.dataset.playing = "true";
    const buf = new Uint8Array(128);
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const a = audio.current;
      if (!a) return;
      a.analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += ((v - 128) / 128) ** 2;
      const level = Math.min(1, Math.sqrt(sum / buf.length) * 3.2);
      stage.level += (level - stage.level) * 0.2;
      meter.current?.style.setProperty("--lv", stage.level.toFixed(3));
      root.style.setProperty("--play", Math.min(1, (a.ctx.currentTime - startedAt.current) / TRACKS[index].length).toFixed(4));
    };
    loop();
    return () => cancelAnimationFrame(frame);
  }, [playing, index]);

  // The voice opens or closes the filter.
  useEffect(
    () =>
      subscribeMode(() => {
        const a = audio.current;
        if (a) a.filter.frequency.setTargetAtTime(CUTOFF[getMode()], a.ctx.currentTime, 0.8);
      }),
    [],
  );

  // Stop the sound and free the audio device when leaving the page.
  useEffect(
    () => () => {
      void audio.current?.ctx.close();
      stage.level = 0;
      delete document.documentElement.dataset.playing;
    },
    [],
  );

  const track = TRACKS[index];
  return (
    <div className="player label" data-playing={playing}>
      <div className="player__keys">
        <button type="button" onClick={() => load(index - 1)} aria-label="Previous movement">
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="M3 3h1.6v10H3zM14 3v10L5.5 8z" />
          </svg>
        </button>
        <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play the score"} aria-pressed={playing}>
          <svg viewBox="0 0 16 16" aria-hidden>
            {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4 2.5v11L13.5 8z" />}
          </svg>
        </button>
        <button type="button" onClick={() => load(index + 1)} aria-label="Next movement">
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="M11.4 3H13v10h-1.6zM2 3v10l8.5-5z" />
          </svg>
        </button>
      </div>
      <span className="player__meter" ref={meter} aria-hidden>
        {[0.6, 1, 0.8, 0.45, 0.7].map((f, i) => (
          <i key={i} style={{ "--f": f } as React.CSSProperties} />
        ))}
      </span>
      <div className="player__title" aria-live="polite">
        <span className="player__marquee">
          {[0, 1].map((k) => (
            <span key={k} aria-hidden={k === 1}>
              {track.title} &nbsp;·&nbsp; Sotto &nbsp;·&nbsp; {playing ? (getMode() === "hushed" ? "pp, hushed" : "ƒ, aloud") : "press play"} &nbsp;·&nbsp;&nbsp;
            </span>
          ))}
        </span>
      </div>
      <span className="player__time">
        {time(elapsed)}
        <span className="faint">/{time(track.length)}</span>
      </span>
    </div>
  );
}
