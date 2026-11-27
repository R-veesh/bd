import { useState, useEffect, useCallback } from "react";
import confetti from "canvas-confetti";
import {
  Sparkles,
  Cake,
  Heart,
  Image as ImageIcon,
  PartyPopper,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  BIRTHDAY_PERSON,
  MEMORIES,
  WISH_CARDS,
} from "./data/birthdayData";

// Simple Web Audio Happy Birthday melody (no external MP3 needed)
function playBirthdayChime() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const notes = [
    { freq: 261.63, dur: 0.25 }, // C4
    { freq: 261.63, dur: 0.25 }, // C4
    { freq: 293.66, dur: 0.45 }, // D4
    { freq: 261.63, dur: 0.45 }, // C4
    { freq: 349.23, dur: 0.45 }, // F4
    { freq: 329.63, dur: 0.8 },  // E4
  ];

  let time = ctx.currentTime + 0.05;
  notes.forEach(({ freq, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.14, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur);
    time += dur + 0.04;
  });
}

export default function App() {
  const [candlesLit, setCandlesLit] = useState(true);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [soundPlayed, setSoundPlayed] = useState(false);

  const fireConfetti = useCallback(() => {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: ["#f5c451", "#ff5e8a", "#c4b5fd", "#38bdf8"],
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fireConfetti();
    }, 500);
    return () => clearTimeout(timer);
  }, [fireConfetti]);

  const handleBlowCandles = () => {
    if (candlesLit) {
      setCandlesLit(false);
      confetti({
        particleCount: 140,
        spread: 100,
        origin: { y: 0.65 },
        colors: ["#f5c451", "#ff5e8a", "#fde68a", "#ffffff"],
      });
    } else {
      setCandlesLit(true);
    }
  };

  const handleToggleChime = () => {
    playBirthdayChime();
    setSoundPlayed(true);
  };

  return (
    <div className="page-shell">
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
            onClick={handleToggleChime}
            title="Play Birthday Chime"
          >
            {soundPlayed ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>Play Chime</span>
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
              A collection of moments worth celebrating. (Add your photos in{" "}
              <code>public/images/</code> and update{" "}
              <code>src/data/birthdayData.js</code>)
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
                  {item.image ? (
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
                <span className="wish-emoji">{wish.emoji}</span>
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
            Made with <Heart size={15} color="#ff5e8a" fill="#ff5e8a" /> for{" "}
            {BIRTHDAY_PERSON.name}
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
              {selectedMemory.image ? (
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
