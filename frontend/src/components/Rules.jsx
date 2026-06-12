import { useEffect, useRef } from 'react';
import { useFetch } from '../hooks/useFetch.js';

const ICONS = {
  bounce: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>,
  net:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
  grid:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="3" x2="9" y2="21"/></svg>,
  cross:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>,
  check:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>,
  nonet:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18.364 5.636A9 9 0 115.636 18.364"/><path d="M5 5l14 14"/></svg>,
  nocarry:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>,
  nodouble:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  wait:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14"/><circle cx="5" cy="12" r="2.5"/></svg>,
  body:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/></svg>,
  racket: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  serve:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>,
};

const ICON_KEYS = [
  'bounce','net','grid','cross',
  'check','nonet','nocarry','nodouble',
  'wait','body','racket','serve',
];

export default function Rules() {
  const { data: rules, loading } = useFetch('/api/rules');
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { ref.current.classList.add('visible'); obs.disconnect(); } },
      { threshold: 0.1 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const basic   = (rules ?? []).filter(r => r.category === 'basic');
  const general = (rules ?? []).filter(r => r.category === 'general');

  return (
    <section id="rules">

      <div className="container">

        <div className="section-head reveal" ref={ref}>
          <div className="section-chip"><span className="dot" aria-hidden="true" />Official Rules</div>
          <h2>Rules of the Game</h2>
          <p className="section-sub">From the basics of how the ball must be played to the full General Rules of Tennis.</p>
        </div>

        {/* Basic rules */}
        <div className="glass" style={{ marginBottom: 20 }}>
          <div className="rules-subhead">
            <span className="tag-pill">Basics</span>
            How the Ball Must Be Played
          </div>
          <div className="rules-list">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rule-row skeleton" style={{ height: 72 }} />
                ))
              : basic.map((rule, i) => (
                  <RuleRow key={rule._id} rule={rule} icon={ICONS[ICON_KEYS[i]] ?? ICONS.check} index={i} />
                ))
            }
          </div>
        </div>

        {/* General rules */}
        <div className="glass">
          <div className="rules-subhead">
            <span className="tag-pill">Official</span>
            General Rules of Tennis
          </div>
          <div className="rules-list">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="rule-row skeleton" style={{ height: 72 }} />
                ))
              : general.map((rule, i) => (
                  <RuleRow key={rule._id} rule={rule} icon={ICONS[ICON_KEYS[4 + i]] ?? ICONS.check} index={i} />
                ))
            }
          </div>
        </div>

      </div>
    </section>
  );
}

function RuleRow({ rule, icon, index = 0 }) {
  return (
    <div className="rule-row rule-row-enter" style={{ '--i': index }}>
      <div className="rule-ico">{icon}</div>
      <div className="rule-body">
        <h3>{rule.title}</h3>
        <p>{rule.description}</p>
      </div>
      <span className={`tag-pill ${rule.tagColor !== 'default' ? rule.tagColor : ''}`}>
        {rule.tagLabel}
      </span>
    </div>
  );
}
