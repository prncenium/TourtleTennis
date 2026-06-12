import { useEffect, useRef } from 'react';
import { useFetch } from '../hooks/useFetch.js';

const SCORE_PILLS = [
  { label: '0 pts',  desc: 'Love'                   },
  { label: '1 pt',   desc: '15'                     },
  { label: '2 pts',  desc: '30'                     },
  { label: '3 pts',  desc: '40'                     },
  { label: '4 pts',  desc: 'Game (if no deuce)'     },
  { label: '40-40',  desc: 'Deuce → need +2 to win' },
];

export default function Scoring() {
  const { data: scores, loading } = useFetch('/api/scoring');
  const ref = useRef(null);

  /* Section reveal */
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { ref.current.classList.add('visible'); obs.disconnect(); } },
      { threshold: 0.1 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="scoring">
      <div className="container">

        <div className="section-head reveal" ref={ref}>
          <div className="section-chip"><span className="dot" aria-hidden="true" />Scoring System</div>
          <h2>How Scoring Works</h2>
          <p className="section-sub">
            Tennis uses a unique point system. Each game progresses through
            four levels before a winner is declared.
          </p>
        </div>

        <div className="glass">

          {/* Score orb track with bouncing ball */}
          <div className="score-track-wrap">
            <div className="score-bounce-ball" aria-hidden="true">
              <ScoreBallSVG />
            </div>
            <div className="score-track" role="list" aria-label="Tennis scoring progression">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="score-orb skeleton" style={{ borderRadius:'50%' }} />
                  ))
                : (scores ?? []).map((s, i) => (
                    <ScoreEntry
                      key={s._id}
                      score={s}
                      index={i}
                      showChevron={i < (scores.length - 1)}
                    />
                  ))
              }
            </div>
          </div>

          {/* Deuce box */}
          <div className="deuce-box">
            <TennisBallSVG />
            <div className="deuce-title">40 – 40 = Deuce</div>
            <p className="deuce-sub">
              When both players reach <strong>40 each</strong>, it is called <strong>Deuce</strong>.
              To win the game, a player must then win <strong>two consecutive points</strong>.
              The first point gained at deuce earns <em>Advantage</em>; the second wins the game.
            </p>
          </div>

          {/* Score pills */}
          <div className="score-pills">
            {SCORE_PILLS.map(p => (
              <div key={p.label} className="score-pill">
                <strong>{p.label}</strong> = {p.desc}
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}

/* Ball lands at orb i at time i*0.8s (within a 10s cycle) */
const ORB_DELAYS = [0, 0.8, 1.6, 2.4, 3.2];

function ScoreEntry({ score, index, showChevron }) {
  const delay = ORB_DELAYS[index] ?? 0;
  return (
    <>
      <div
        className={`score-orb ${score.isWin ? 'win' : ''}`}
        role="listitem"
        aria-label={`${score.value} — ${score.label}`}
        style={{
          animation: `${score.isWin ? 'orbGlowWin' : 'orbGlow'} 10s linear infinite`,
          animationDelay: `${delay}s`,
        }}
      >
        {score.value}
        <span>{score.label}</span>
      </div>
      {showChevron && (
        <div className="score-chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      )}
    </>
  );
}

function ScoreBallSVG() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <circle cx="13" cy="13" r="12" fill="rgba(164,211,95,.92)" stroke="#7CB342" strokeWidth="1.6"/>
      <path d="M2 16 Q13 10 24 16" stroke="rgba(255,255,255,.75)" strokeWidth="1.8" fill="none"/>
      <path d="M2 10 Q13 16 24 10" stroke="rgba(255,255,255,.75)" strokeWidth="1.8" fill="none"/>
    </svg>
  );
}

function TennisBallSVG() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="rgba(164,211,95,.22)" stroke="#9CCC65" strokeWidth="2.2" />
      <path d="M4 25 Q20 16 36 25" stroke="#9CCC65" strokeWidth="2" fill="none" />
      <path d="M4 15 Q20 24 36 15" stroke="#9CCC65" strokeWidth="2" fill="none" />
    </svg>
  );
}
