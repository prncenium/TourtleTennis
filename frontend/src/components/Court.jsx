import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFetch } from '../hooks/useFetch.js';
import ModelViewer3D from './ModelViewer3D.jsx';
import { useAnchoredZoom, originFromEvent } from '../hooks/useAnchoredZoom.js';

export default function Court() {
  const { data: dims, loading } = useFetch('/api/court');
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { ref.current.classList.add('visible'); obs.disconnect(); } },
      { threshold: 0.08 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const [view, setView] = useState('diagram');
  const [diagModal, setDiagModal] = useState(null); // null | { x, y }
  const { panelRef, style: diagPanelStyle } = useAnchoredZoom(diagModal);

  /* Close modal on ESC — page stays scrollable while the modal is open */
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setDiagModal(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section id="court">
      <div className="container">

        {/* ── Heading ── */}
        <div className="section-head reveal" ref={ref}>
          <div className="section-chip"><span className="dot" aria-hidden="true" />Court Layout</div>
          <h2>Court Dimensions</h2>
          <p className="section-sub">
            The official measurements of a tennis court — every line, zone, and distance labelled.
            Rotate the 3D model or switch to the diagram view.
          </p>
        </div>

        {/* ── Viewer Card ── */}
        <div className="court-viewer-card glass">

          {/* Toggle bar */}
          <div className="court-toggle-bar">
            <div className="court-toggle" role="tablist">
              <button
                role="tab"
                aria-selected={view === 'diagram'}
                className={`court-toggle-btn ${view === 'diagram' ? 'active' : ''}`}
                onClick={() => setView('diagram')}
              >
                <DiagramIcon />
                Diagram
              </button>
              <button
                role="tab"
                aria-selected={view === '3d'}
                className={`court-toggle-btn ${view === '3d' ? 'active' : ''}`}
                onClick={() => setView('3d')}
              >
                <CubeIcon />
                3D Model
              </button>
            </div>

            {view === '3d' && (
              <div className="court-hints" aria-label="Interaction hints">
                <Hint icon={<DragIcon />} label="Drag to rotate" />
                <Hint icon={<ZoomIcon />} label="Scroll to zoom" />
                <Hint icon={<TouchIcon />} label="Pinch on mobile" />
              </div>
            )}
            {view === 'diagram' && (
              <button className="court-expand-btn" onClick={e => setDiagModal(originFromEvent(e))} aria-label="Expand diagram">
                <ExpandIcon /> Full View
              </button>
            )}
          </div>

          {/* Viewer area */}
          <div className="court-viewer-area">
            {view === 'diagram' ? (
              <div
                className="court-svg-box court-svg-clickable"
                onClick={e => setDiagModal(originFromEvent(e))}
                role="button"
                tabIndex={0}
                aria-label="Click to expand diagram"
                onKeyDown={e => e.key === 'Enter' && setDiagModal(originFromEvent(e))}
              >
                <CourtDiagramSVG />
                <div className="court-svg-hint"><ExpandIcon /> Click to expand</div>
              </div>
            ) : (
              <ModelViewer3D />
            )}
          </div>

        </div>

        {/* ── Diagram Modal ── */}
        {diagModal && createPortal(
          <div className="diag-modal-backdrop" onClick={() => setDiagModal(null)} role="dialog" aria-modal="true">
            <div ref={panelRef} className="diag-modal-panel" style={diagPanelStyle} onClick={e => e.stopPropagation()}>
              <div className="diag-modal-header">
                <span className="diag-modal-title">Court Dimensions — Full View</span>
                <button className="diag-modal-close" onClick={() => setDiagModal(null)} aria-label="Close">
                  <CloseIcon />
                </button>
              </div>
              <div className="diag-modal-body">
                <CourtDiagramSVG maxHeight="70vh" />
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* ── Dimension Stats ── */}
        <div className="dim-section">
          <p className="dim-section-label">Official Measurements</p>
          <div className="dim-grid">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="dim-card skeleton dim-skeleton" />
                ))
              : (dims ?? []).map(d => (
                  <DimCard key={d._id} dim={d} />
                ))
            }
          </div>
        </div>

        {/* ── Key facts ── */}
        <div className="court-facts">
          {[
            { icon: <NetIcon />, title: 'Net Height', val: '0.914m at centre, 1.07m at posts' },
            { icon: <AreaIcon />, title: 'Total Play Area', val: '260.75 m² (doubles)' },
            { icon: <LineIcon />, title: 'Service Box', val: '4.11m deep × 4.115m wide each' },
          ].map(f => (
            <div key={f.title} className="court-fact-card glass">
              <div className="court-fact-icon">{f.icon}</div>
              <div>
                <div className="court-fact-title">{f.title}</div>
                <div className="court-fact-val">{f.val}</div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

/* ── Sub-components ── */

function DimCard({ dim }) {
  return (
    <div className="dim-card">
      <div className="dim-val">{dim.value}</div>
      <div className="dim-lbl">{dim.label}</div>
    </div>
  );
}

function Hint({ icon, label }) {
  return (
    <span className="court-hint">
      {icon}
      {label}
    </span>
  );
}

/* ── Icons ── */
function CubeIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" width="16" height="16"><path d="M10 2l8 4.5v7L10 18l-8-4.5v-7L10 2z"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="18" y1="6.5" x2="10" y2="11"/><line x1="2" y1="6.5" x2="10" y2="11"/></svg>;
}
function DiagramIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" width="16" height="16"><rect x="2" y="4" width="16" height="12" rx="2"/><line x1="10" y1="4" x2="10" y2="16"/><line x1="2" y1="10" x2="18" y2="10"/><line x1="5" y1="4" x2="5" y2="16" strokeDasharray="2 2"/><line x1="15" y1="4" x2="15" y2="16" strokeDasharray="2 2"/></svg>;
}
function DragIcon() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" width="13" height="13"><circle cx="8" cy="8" r="2.5"/><path d="M8 2v2M8 12v2M2 8h2M12 8h2"/><path d="M4.5 4.5l1 1M10.5 10.5l1 1M4.5 11.5l1-1M10.5 5.5l1-1"/></svg>;
}
function ZoomIcon() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" width="13" height="13"><circle cx="7" cy="7" r="4.5"/><line x1="11" y1="11" x2="14" y2="14"/><line x1="7" y1="5" x2="7" y2="9"/><line x1="5" y1="7" x2="9" y2="7"/></svg>;
}
function TouchIcon() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" width="13" height="13"><path d="M6 2a2 2 0 014 0v5"/><path d="M6 7V4a2 2 0 012-2"/><path d="M4 8a2 2 0 012-2h4a2 2 0 012 2v3a4 4 0 01-4 4h0a4 4 0 01-4-4V8z"/></svg>;
}
function NetIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" width="18" height="18"><line x1="2" y1="8" x2="18" y2="8" strokeWidth="2.2"/><line x1="2" y1="8" x2="2" y2="16"/><line x1="18" y1="8" x2="18" y2="16"/><line x1="6" y1="8" x2="6" y2="16" strokeDasharray="2 3"/><line x1="10" y1="8" x2="10" y2="16" strokeDasharray="2 3"/><line x1="14" y1="8" x2="14" y2="16" strokeDasharray="2 3"/><line x1="2" y1="12" x2="18" y2="12" strokeDasharray="2 3"/></svg>;
}
function AreaIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" width="18" height="18"><rect x="3" y="3" width="14" height="14" rx="2"/><path d="M3 10h14M10 3v14"/></svg>;
}
function LineIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" width="18" height="18"><rect x="3" y="5" width="14" height="10" rx="2"/><line x1="3" y1="10" x2="17" y2="10"/></svg>;
}
function ExpandIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" width="15" height="15"><path d="M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5"/></svg>;
}
function CloseIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" width="20" height="20"><line x1="4" y1="4" x2="16" y2="16"/><line x1="16" y1="4" x2="4" y2="16"/></svg>;
}

/* ── SVG Diagram (Diagram View) ── */
function CourtDiagramSVG({ maxHeight = 560 }) {
  /* Colour tokens — readable on the dark viewer background */
  const CLN  = 'rgba(255,255,255,0.92)'; // court lines (white)
  const CTXT = 'rgba(255,255,255,0.85)'; // zone labels
  const CDIM = '#4FC3F7';                 // dimension arrows & text (sky-blue)
  const CSUB = '#80CBC4';                 // secondary dimension text (teal)
  const CLBL = '#A5D6A7';                 // line-type labels (light green)

  return (
    <svg viewBox="22 4 636 418" fill="none" role="img"
      aria-label="Tennis court top-down diagram with all dimensions labelled"
      style={{ width:'100%', height:'auto', maxHeight }}>

      <defs>
        {/* Arrow heads — sky-blue to match dimension lines */}
        <marker id="dAL" markerWidth="7" markerHeight="7" refX=".5"  refY="3.5" orient="auto">
          <path d="M7,0 L.5,3.5 L7,7"   stroke={CDIM} strokeWidth="1.3" fill="none"/>
        </marker>
        <marker id="dAR" markerWidth="7" markerHeight="7" refX="6.5" refY="3.5" orient="auto">
          <path d="M0,0 L6.5,3.5 L0,7"  stroke={CDIM} strokeWidth="1.3" fill="none"/>
        </marker>
        <marker id="dAU" markerWidth="7" markerHeight="7" refX="3.5" refY=".5"  orient="auto">
          <path d="M0,7 L3.5,.5 L7,7"   stroke={CSUB} strokeWidth="1.3" fill="none"/>
        </marker>
        <marker id="dAD" markerWidth="7" markerHeight="7" refX="3.5" refY="6.5" orient="auto">
          <path d="M0,0 L3.5,6.5 L7,0"  stroke={CSUB} strokeWidth="1.3" fill="none"/>
        </marker>

        {/* Court surface gradient — darker surround → lighter inner */}
        <linearGradient id="cGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%"   stopColor="#1B5226"/>
          <stop offset="100%" stopColor="#2E7D34"/>
        </linearGradient>
        <linearGradient id="svcGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%"   stopColor="#236B2E"/>
          <stop offset="100%" stopColor="#388E3C"/>
        </linearGradient>
      </defs>

      {/* ── Outer court (surround / runback) ── */}
      <rect x="55" y="35" width="570" height="350" rx="4" fill="#1B5226"/>

      {/* ── Main doubles playing area ── */}
      <rect x="105" y="35" width="470" height="350" fill="url(#cGrad)"/>

      {/* ── Service box zones (slightly lighter) ── */}
      <rect x="105" y="155" width="470" height="110" fill="url(#svcGrad)" opacity="0.6"/>

      {/* ── All white court lines ── */}
      {/* Outer doubles boundary */}
      <rect x="105" y="35" width="470" height="350" fill="none" stroke={CLN} strokeWidth="2.4"/>

      {/* Singles sidelines */}
      <line x1="155" y1="35"  x2="155" y2="385" stroke={CLN} strokeWidth="1.7"/>
      <line x1="525" y1="35"  x2="525" y2="385" stroke={CLN} strokeWidth="1.7"/>

      {/* Service lines */}
      <line x1="155" y1="155" x2="525" y2="155" stroke={CLN} strokeWidth="1.7"/>
      <line x1="155" y1="265" x2="525" y2="265" stroke={CLN} strokeWidth="1.7"/>

      {/* Centre service lines */}
      <line x1="340" y1="35"  x2="340" y2="155" stroke={CLN} strokeWidth="1.7"/>
      <line x1="340" y1="265" x2="340" y2="385" stroke={CLN} strokeWidth="1.7"/>

      {/* Centre marks on baselines */}
      <line x1="340" y1="35"  x2="340" y2="54"  stroke={CLN} strokeWidth="2.6"/>
      <line x1="340" y1="366" x2="340" y2="385" stroke={CLN} strokeWidth="2.6"/>

      {/* ── Net ── */}
      <line x1="55"  y1="210" x2="625" y2="210" stroke="rgba(255,255,255,0.55)" strokeWidth="1" strokeDasharray="4 3"/>
      <line x1="105" y1="210" x2="525" y2="210" stroke={CLN} strokeWidth="3.2"/>
      {/* Centre strap */}
      <line x1="340" y1="198" x2="340" y2="222" stroke={CLN} strokeWidth="2.2"/>

      {/* NET label badge */}
      <rect x="308" y="200" width="64" height="20" rx="4" fill="rgba(0,0,0,0.55)"/>
      <text x="340" y="214" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9.5"
        fontWeight="800" letterSpacing="1" fill="#FFFFFF">NET</text>

      {/* Net posts */}
      <rect x="100" y="205" width="5"  height="12" rx="1.5" fill={CLN}/>
      <rect x="525" y="205" width="5"  height="12" rx="1.5" fill={CLN}/>
      <rect x="55"  y="206" width="4"  height="9"  rx="1"   fill="rgba(255,255,255,0.45)"/>
      <rect x="621" y="206" width="4"  height="9"  rx="1"   fill="rgba(255,255,255,0.45)"/>

      {/* ── Zone labels ── */}
      <text x="247" y="104" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9" fontWeight="700" fill={CTXT}>Right Service</text>
      <text x="247" y="116" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9" fontWeight="700" fill={CTXT}>Court</text>
      <text x="433" y="104" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9" fontWeight="700" fill={CTXT}>Left Service</text>
      <text x="433" y="116" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9" fontWeight="700" fill={CTXT}>Court</text>
      <text x="247" y="312" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9" fontWeight="700" fill={CTXT}>Left Service</text>
      <text x="247" y="324" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9" fontWeight="700" fill={CTXT}>Court</text>
      <text x="433" y="312" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9" fontWeight="700" fill={CTXT}>Right Service</text>
      <text x="433" y="324" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="9" fontWeight="700" fill={CTXT}>Court</text>

      {/* Alley labels */}
      <text x="130" y="213" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="7" fill="rgba(165,214,167,0.75)"
        transform="rotate(-90 130 213)">Doubles Alley</text>
      <text x="550" y="213" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="7" fill="rgba(165,214,167,0.75)"
        transform="rotate(90 550 213)">Doubles Alley</text>

      {/* Line type labels (outside the court) */}
      <text x="630" y="40"  fontFamily="Inter,sans-serif" fontSize="7.5" fill={CLBL}>Baseline</text>
      <text x="630" y="383" fontFamily="Inter,sans-serif" fontSize="7.5" fill={CLBL}>Baseline</text>
      <text x="530" y="152" fontFamily="Inter,sans-serif" fontSize="7"   fill={CLBL}>Service line</text>
      <text x="530" y="270" fontFamily="Inter,sans-serif" fontSize="7"   fill={CLBL}>Service line</text>
      <text x="343" y="90"  fontFamily="Inter,sans-serif" fontSize="7"   fill={CLBL}>Centre</text>
      <text x="343" y="100" fontFamily="Inter,sans-serif" fontSize="7"   fill={CLBL}>service line</text>

      {/* ── Dimension arrows (sky-blue) ── */}
      {/* Total length */}
      <line x1="55" y1="18" x2="625" y2="18" stroke={CDIM} strokeWidth="1.4"
        markerStart="url(#dAL)" markerEnd="url(#dAR)"/>
      <rect x="266" y="9" width="148" height="16" rx="4" fill="rgba(5,10,20,0.75)"/>
      <text x="340" y="20" textAnchor="middle" fontFamily="Inter,sans-serif"
        fontSize="10" fontWeight="700" fill={CDIM}>23.77m — Total Length</text>

      {/* Half length */}
      <line x1="55" y1="400" x2="340" y2="400" stroke={CSUB} strokeWidth="1.2"
        markerStart="url(#dAL)" markerEnd="url(#dAR)" opacity=".8"/>
      <text x="197" y="413" textAnchor="middle" fontFamily="Inter,sans-serif"
        fontSize="9" fill={CSUB}>11.88m (half)</text>

      {/* Doubles width */}
      <line x1="648" y1="35" x2="648" y2="385" stroke={CDIM} strokeWidth="1.4"
        markerStart="url(#dAU)" markerEnd="url(#dAD)"/>
      <text x="665" y="213" textAnchor="middle" fontFamily="Inter,sans-serif"
        fontSize="8.5" fontWeight="700" fill={CDIM} transform="rotate(90 665 213)">10.97m doubles</text>

      {/* Singles width */}
      <line x1="33" y1="35" x2="33" y2="385" stroke={CSUB} strokeWidth="1"
        strokeDasharray="4 3" markerStart="url(#dAU)" markerEnd="url(#dAD)" opacity=".7"/>
      <text x="16" y="213" textAnchor="middle" fontFamily="Inter,sans-serif"
        fontSize="8.5" fill={CSUB} transform="rotate(-90 16 213)">8.23m singles</text>

      {/* Alley width */}
      <line x1="105" y1="50" x2="155" y2="50" stroke={CSUB} strokeWidth="1.2"
        markerStart="url(#dAL)" markerEnd="url(#dAR)" opacity=".75"/>
      <text x="130" y="44" textAnchor="middle" fontFamily="Inter,sans-serif"
        fontSize="8" fill={CSUB}>1.37m</text>

      {/* Service line depth */}
      <line x1="88" y1="155" x2="88" y2="210" stroke={CSUB} strokeWidth="1.2"
        markerStart="url(#dAU)" markerEnd="url(#dAD)" opacity=".75"/>
      <text x="66" y="187" textAnchor="middle" fontFamily="Inter,sans-serif"
        fontSize="8" fill={CSUB}>4.11m</text>

      {/* Half-court width */}
      <line x1="155" y1="178" x2="340" y2="178" stroke={CSUB} strokeWidth="1"
        strokeDasharray="3 3" opacity=".5"/>
      <text x="248" y="173" textAnchor="middle" fontFamily="Inter,sans-serif"
        fontSize="7.5" fill={CSUB}>5.48m service box</text>
    </svg>
  );
}
