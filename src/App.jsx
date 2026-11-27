import { useState, useEffect, useCallback, useRef } from "react";
import confetti from "canvas-confetti";
import {
  Sparkles,
  Cake,
  Heart,
  Image as ImageIcon,
  PartyPopper,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Mic,
  X,
} from "lucide-react";
import {
  BIRTHDAY_PERSON,
  MEMORIES,
  WISH_CARDS,
} from "./data/birthdayData";
import myWishAudio from "./assets/my wish.mp3";

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [candlesLit, setCandlesLit] = useState(true);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [isBgMusicPlaying, setIsBgMusicPlaying] = useState(true);
  const [isPlayingWish, setIsPlayingWish] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioTime, setAudioTime] = useState({ current: 0, duration: 0 });
  const audioRef = useRef(null);
  const bgCtxRef = useRef(null);
  const bgTimerRef = useRef(null);
  const bgMutedRef = useRef(false);

  useEffect(() => {
    const audio = new Audio(myWishAudio);
    audio.onloadedmetadata = () => {
      setAudioTime((prev) => ({ ...prev, duration: audio.duration || 0 }));
    };
    audio.ontimeupdate = () => {
      const dur = audio.duration || 1;
      setAudioProgress((audio.currentTime / dur) * 100);
      setAudioTime({ current: audio.currentTime, duration: audio.duration || 0 });
    };
    audio.onended = () => {
      setIsPlayingWish(false);
      setAudioProgress(0);
    };
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = "";
    };
  }, []);

  const formatTime = (secs) => {
    if (!secs || Number.isNaN(secs)) return "0:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const fireConfetti = useCallback(() => {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: ["#bf6b85", "#f8d4df", "#ffd784", "#693649"],
    });
  }, []);

  useEffect(() => {
    let minTimePassed = false;
    let pageLoaded = document.readyState === "complete";

    const tryFinish = () => {
      if (minTimePassed && pageLoaded) {
        setIsLoading(false);
      }
    };

    const minTimer = setTimeout(() => {
      minTimePassed = true;
      tryFinish();
    }, 1800);

    const onLoad = () => {
      pageLoaded = true;
      tryFinish();
    };

    if (!pageLoaded) {
      window.addEventListener("load", onLoad, { once: true });
    }

    return () => {
      clearTimeout(minTimer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  useEffect(() => {
    if (isLoading) return;
    const timer = setTimeout(() => {
      fireConfetti();
    }, 300);
    return () => clearTimeout(timer);
  }, [fireConfetti, isLoading]);

  const handleBlowCandles = () => {
    if (candlesLit) {
      setCandlesLit(false);
      confetti({
        particleCount: 140,
        spread: 100,
        origin: { y: 0.65 },
        colors: ["#bf6b85", "#f8d4df", "#ffd784", "#693649"],
      });
    } else {
      setCandlesLit(true);
    }
  };

  // Happy Birthday background tone loop
  const stopBgTone = useCallback(() => {
    if (bgTimerRef.current) {
      clearTimeout(bgTimerRef.current);
      bgTimerRef.current = null;
    }
    if (bgCtxRef.current && bgCtxRef.current.state === "running") {
      bgCtxRef.current.suspend().catch(() => {});
    }
  }, []);

  const startBgTone = useCallback(() => {
    if (bgMutedRef.current) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!bgCtxRef.current) {
      bgCtxRef.current = new AudioCtx();
    }
    const ctx = bgCtxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const melody = [
      { freq: 261.63, dur: 0.28 }, { freq: 261.63, dur: 0.28 },
      { freq: 293.66, dur: 0.5 },  { freq: 261.63, dur: 0.5 },
      { freq: 349.23, dur: 0.5 },  { freq: 329.63, dur: 0.9 },
      { freq: 261.63, dur: 0.28 }, { freq: 261.63, dur: 0.28 },
      { freq: 293.66, dur: 0.5 },  { freq: 261.63, dur: 0.5 },
      { freq: 392.0,  dur: 0.5 },  { freq: 349.23, dur: 0.9 },
    ];

    const playLoop = () => {
      if (bgMutedRef.current || !bgCtxRef.current) return;
      const c = bgCtxRef.current;
      if (c.state !== "running") return;
      let t = c.currentTime + 0.05;
      melody.forEach(({ freq, dur }) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(t);
        osc.stop(t + dur);
        t += dur + 0.05;
      });
      const totalMs = melody.reduce((acc, n) => acc + (n.dur + 0.05) * 1000, 0) + 800;
      bgTimerRef.current = setTimeout(playLoop, totalMs);
    };

    if (ctx.state === "running") {
      if (!bgTimerRef.current) playLoop();
    } else {
      ctx
        .resume()
        .then(() => {
          if (!bgMutedRef.current && !bgTimerRef.current) {
            playLoop();
          }
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    startBgTone();
    const unlock = () => {
      if (!bgMutedRef.current) {
        startBgTone();
      }
      window.removeEventListener("pointerdown", unlock);
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      stopBgTone();
      if (bgCtxRef.current) {
        bgCtxRef.current.close().catch(() => {});
      }
    };
  }, [startBgTone, stopBgTone]);

  const handleToggleBgMusic = () => {
    if (isBgMusicPlaying) {
      bgMutedRef.current = true;
      stopBgTone();
      setIsBgMusicPlaying(false);
    } else {
      bgMutedRef.current = false;
      startBgTone();
      setIsBgMusicPlaying(true);
    }
  };

  const handleToggleWishAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlayingWish) {
      audio.pause();
      setIsPlayingWish(false);
    } else {
      audio.play().catch(() => {});
      setIsPlayingWish(true);
    }
  };

  return (
    <div className="page-shell">
      {isLoading && (
        <div className="loader-screen" role="status" aria-live="polite">
          <div className="loader-card">
            <h2 className="loader-title font-display">
              Preparing {BIRTHDAY_PERSON.name}&apos;s Surprise...
            </h2>
            <p className="loader-subtitle">are you ready baby</p>
            <div className="loader-bar-track">
              <div className="loader-bar-fill" />
            </div>
          </div>
        </div>
      )}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />

      <div className="container">
        {/* Top Bar */}
        <header className="top-bar">
          <div className="brand-pill">
            <Sparkles size={16} />
            <span>{BIRTHDAY_PERSON.name}&apos;s Birthday</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={handleToggleBgMusic}
            title={isBgMusicPlaying ? "Mute Birthday Tone" : "Play Birthday Tone"}
            aria-label={isBgMusicPlaying ? "Mute Birthday Tone" : "Play Birthday Tone"}
          >
            {isBgMusicPlaying ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </header>

        {/* Hero Section */}
        <section className="hero">
          <div className="hero-badge">
            <PartyPopper size={15} />
            <span>It&apos;s Celebration Time</span>
          </div>

          <h1 className="hero-title font-display">
            Happy Birthday, <br />
            <span className="gradient-name">{BIRTHDAY_PERSON.name}!</span>
          </h1>

          <p className="hero-subtitle">{BIRTHDAY_PERSON.heroMessage}</p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={fireConfetti}
            >
              <PartyPopper size={18} />
              <span>Launch Confetti</span>
            </button>
            <a href="#cake" className="btn-secondary">
              <Cake size={18} />
              <span>Make a Wish</span>
            </a>
          </div>
        </section>

        {/* Interactive Cake Section */}
        <section id="cake" className="section">
          <div className="cake-card">
            <h2 className="section-title font-display">Make a Birthday Wish</h2>
            <p className="section-desc">
              {candlesLit
                ? "Close your eyes, make a wish, and blow out the candles!"
                : "Your wish is on its way! May all your dreams come true."}
            </p>

            <div className="cake-stage">
              <div className="candles-row">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <div key={idx} className="candle">
                    {candlesLit && <div className="flame" />}
                  </div>
                ))}
              </div>
              <div className="cake-top" />
              <div className="cake-base">{BIRTHDAY_PERSON.name}</div>
              <div className="cake-plate" />
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={handleBlowCandles}
            >
              <Sparkles size={18} />
              <span>
                {candlesLit ? "Blow Out Candles" : "Relight Candles"}
              </span>
            </button>

            {!candlesLit && (
              <div className="wish-reveal">
                🎉 Happy Birthday, <strong>{BIRTHDAY_PERSON.name}</strong>! Here&apos;s to
                health, happiness, and an unforgettable year ahead.
              </div>
            )}
          </div>
        </section>

        {/* Memories / Photo Gallery */}
        <section id="memories" className="section">
          <div className="section-header">
            <h2 className="section-title font-display">Precious Memories</h2>
            <p className="section-desc">
              A collection of moments worth celebrating.
            </p>
          </div>

          <div className="gallery-grid">
            {MEMORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="memory-card"
                onClick={() => setSelectedMemory(item)}
              >
                <div className="memory-media">
                  {item.type === "video" && item.image ? (
                    <video
                      src={item.image}
                      muted
                      playsInline
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : item.image ? (
                    <img src={item.image} alt={item.title} loading="lazy" />
                  ) : (
                    <div className="memory-placeholder">
                      <ImageIcon size={36} strokeWidth={1.5} />
                      <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                        Photo Placeholder #{item.id}
                      </span>
                      <span style={{ fontSize: "0.75rem", opacity: 0.75 }}>
                        Add image later
                      </span>
                    </div>
                  )}
                </div>
                <div className="memory-body">
                  <div className="memory-date">{item.date}</div>
                  <h3 className="memory-title">{item.title}</h3>
                  <p className="memory-caption">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Voice Note from Raveesha (below Memories) */}
        <section className="section" style={{ paddingTop: "12px" }}>
          <div className="voice-card">
            <div className="voice-header">
              <div className="voice-avatar">
                <Mic size={20} />
              </div>
              <div>
                <div className="voice-title">Voice Wish from Raveesha</div>
                <div className="voice-subtitle">
                  Tap play to listen to my birthday wish for you
                </div>
              </div>
            </div>

            <div className="voice-player">
              <button
                type="button"
                className="voice-play-btn"
                onClick={handleToggleWishAudio}
                aria-label={isPlayingWish ? "Pause voice wish" : "Play voice wish"}
              >
                {isPlayingWish ? <Pause size={20} /> : <Play size={20} style={{ marginLeft: "2px" }} />}
              </button>

              <div className="voice-track-wrap">
                <div className="voice-bars">
                  {[35, 65, 45, 85, 55, 95, 70, 40, 80, 60, 90, 50, 75, 45, 65, 85, 55, 40, 70, 50].map(
                    (height, idx) => {
                      const barPct = (idx / 20) * 100;
                      const active = barPct <= audioProgress;
                      return (
                        <span
                          key={idx}
                          className={`voice-bar ${active ? "active" : ""} ${
                            isPlayingWish ? "playing" : ""
                          }`}
                          style={{
                            height: `${height}%`,
                            animationDelay: `${idx * 0.06}s`,
                          }}
                        />
                      );
                    }
                  )}
                </div>
                <div className="voice-times">
                  <span>{formatTime(audioTime.current)}</span>
                  <span>{formatTime(audioTime.duration)}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Wish Cards */}
        <section className="section">
          <div className="section-header">
            <h2 className="section-title font-display">Wishes for You</h2>
            <p className="section-desc">
              Everything we hope this new year of life brings to you.
            </p>
          </div>

          <div className="wishes-grid">
            {WISH_CARDS.map((wish) => (
              <div key={wish.title} className="wish-card">
                <h3>{wish.title}</h3>
                <p>{wish.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Personal Letter */}
        <section className="section">
          <div className="letter-card">
            <h2
              className="section-title font-display"
              style={{ marginBottom: "20px" }}
            >
              {BIRTHDAY_PERSON.letterTitle}
            </h2>
            {BIRTHDAY_PERSON.letterBody.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
            <div className="letter-sign font-script">
              {BIRTHDAY_PERSON.letterSignOff}
              <br />
              {BIRTHDAY_PERSON.senderName}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="footer">
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            Sent <Heart size={15} color="#bf6b85" fill="#bf6b85" /> by{" "}
            Raveesha
          </span>
        </footer>
      </div>

      {/* Lightbox Modal */}
      {selectedMemory && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedMemory(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedMemory(null)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
            <div className="memory-media" style={{ aspectRatio: "16/11" }}>
              {selectedMemory.type === "video" && selectedMemory.image ? (
                <video
                  src={selectedMemory.image}
                  controls
                  autoPlay
                  style={{ width: "100%", height: "100%", objectFit: "contain", background: "#000" }}
                />
              ) : selectedMemory.image ? (
                <img
                  src={selectedMemory.image}
                  alt={selectedMemory.title}
                />
              ) : (
                <div className="memory-placeholder">
                  <ImageIcon size={44} strokeWidth={1.5} />
                  <span>Photo Placeholder #{selectedMemory.id}</span>
                </div>
              )}
            </div>
            <div className="memory-body">
              <div className="memory-date">{selectedMemory.date}</div>
              <h3 className="memory-title">{selectedMemory.title}</h3>
              <p className="memory-caption">{selectedMemory.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
