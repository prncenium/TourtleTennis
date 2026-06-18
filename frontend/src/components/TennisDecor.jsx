/* Floating rackets + balls in viewport margins, and a screen-crossing ball.
   Uses position:fixed so it works consistently across all pages.
   Reuses CSS keyframes: rfdFloat, crossX, crossBounceY, crossShadow */

const TURTLE_IMG = 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781816202/edited-photo_u8ia4l.png';

export default function TennisDecor() {
  /* Picks a side fresh on every mount — i.e. every page load / navigation */
  const side = Math.random() < 0.5 ? 'left' : 'right';

  return (
    <>
      {/* ── Mascot in the margin — randomly left or right per page ── */}
      <img
        src={TURTLE_IMG}
        alt=""
        aria-hidden="true"
        className="tourtle-decor"
        style={{ [side]: '1.4%', top: `${18 + Math.random() * 55}%` }}
      />

      {/* ── Margin rackets + balls ── */}
      <div className="page-decor" aria-hidden="true">
        {/* LEFT — rackets */}
        <div className="pgd" style={{ left:'1.2%', top:'20%', '--dur':'8.4s', '--del':'0s',   '--r0':'-26deg', '--r1':'-18deg' }}><RacketSVG size={68}/></div>
        <div className="pgd" style={{ left:'1.8%', top:'58%', '--dur':'7.0s', '--del':'2.3s', '--r0':'-10deg', '--r1':'0deg'   }}><RacketSVG size={50} pink/></div>
        {/* LEFT — balls */}
        <div className="pgd" style={{ left:'1.6%', top:'38%', '--dur':'5.8s', '--del':'1.5s', '--r0':'0deg', '--r1':'0deg' }}><BallSVG size={34} uid="tdl1"/></div>
        <div className="pgd" style={{ left:'1.4%', top:'76%', '--dur':'6.9s', '--del':'3.9s', '--r0':'0deg', '--r1':'0deg' }}><BallSVG size={28} uid="tdl2"/></div>
        {/* RIGHT — rackets */}
        <div className="pgd" style={{ right:'1.2%', top:'14%', '--dur':'7.6s', '--del':'1.1s', '--r0':'20deg', '--r1':'12deg' }}><RacketSVG size={72}/></div>
        <div className="pgd" style={{ right:'1.8%', top:'62%', '--dur':'9.1s', '--del':'3.5s', '--r0':'10deg', '--r1':'18deg' }}><RacketSVG size={54} pink/></div>
        {/* RIGHT — balls */}
        <div className="pgd" style={{ right:'1.6%', top:'32%', '--dur':'6.5s', '--del':'2.7s', '--r0':'0deg', '--r1':'0deg' }}><BallSVG size={40} uid="tdr1"/></div>
        <div className="pgd" style={{ right:'1.4%', top:'78%', '--dur':'5.3s', '--del':'0.7s', '--r0':'0deg', '--r1':'0deg' }}><BallSVG size={30} uid="tdr2"/></div>
      </div>

      {/* ── Screen-crossing bouncing ball ── */}
      <div className="page-cross-ball" aria-hidden="true">
        <div className="page-cross-inner">
          <BallSVG size={46} uid="tdcb"/>
        </div>
        <div className="page-cross-shadow"/>
      </div>
    </>
  );
}

/* Tennis racket SVG */
function RacketSVG({ size = 64, pink: isPink = false }) {
  const col  = isPink ? 'rgba(219,39,119,0.50)' : 'rgba(219,39,119,0.38)';
  const fill = isPink ? 'rgba(219,39,119,0.07)' : 'rgba(219,39,119,0.05)';
  const strW = size < 56 ? '1.8' : '2.2';
  return (
    <svg width={size} height={size * 1.55} viewBox="0 0 60 94" fill="none">
      <ellipse cx="30" cy="30" rx="22" ry="27" fill={fill} stroke={col} strokeWidth={strW}/>
      {[15,21,27,33,39,45].map(y => (
        <line key={y}
          x1={30 - Math.sqrt(Math.max(0, 484-(y-30)**2))+1}
          x2={30 + Math.sqrt(Math.max(0, 484-(y-30)**2))-1}
          y1={y} y2={y} stroke={col} strokeWidth="0.9" strokeOpacity="0.7"/>
      ))}
      {[18,24,30,36,42].map(x => (
        <line key={x}
          x1={x} y1={30 - Math.sqrt(Math.max(0, 484-(x-30)**2))+1}
          x2={x} y2={30 + Math.sqrt(Math.max(0, 484-(x-30)**2))-1}
          stroke={col} strokeWidth="0.9" strokeOpacity="0.7"/>
      ))}
      <path d="M22 55 L26 57 L26 68 L34 68 L34 57 L38 55" stroke={col} strokeWidth={strW} fill={fill}/>
      <rect x="25" y="68" width="10" height="22" rx="4" fill={fill} stroke={col} strokeWidth={strW}/>
      <line x1="25" y1="74" x2="35" y2="74" stroke={col} strokeWidth="1" strokeOpacity="0.5"/>
      <line x1="25" y1="80" x2="35" y2="80" stroke={col} strokeWidth="1" strokeOpacity="0.5"/>
    </svg>
  );
}

/* Green tennis ball SVG */
function BallSVG({ size = 38, uid = 'td' }) {
  const gId = `${uid}G`;
  const sId = `${uid}S`;
  return (
    <svg width={size} height={size} viewBox="0 0 46 46" fill="none">
      <defs>
        <radialGradient id={gId} cx="36%" cy="30%" r="65%">
          <stop offset="0%"   stopColor="#E2F04A"/>
          <stop offset="55%"  stopColor="#8BC34A"/>
          <stop offset="100%" stopColor="#4A7C1F"/>
        </radialGradient>
        <radialGradient id={sId} cx="28%" cy="26%" r="38%">
          <stop offset="0%"   stopColor="rgba(255,255,255,0.48)"/>
          <stop offset="100%" stopColor="rgba(255,255,255,0)"/>
        </radialGradient>
      </defs>
      <circle cx="23" cy="23" r="21" fill={`url(#${gId})`}/>
      <path d="M4 28 Q23 16 42 28" stroke="rgba(255,255,255,0.65)" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <path d="M4 18 Q23 30 42 18" stroke="rgba(255,255,255,0.65)" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <circle cx="23" cy="23" r="21" fill={`url(#${sId})`}/>
    </svg>
  );
}
