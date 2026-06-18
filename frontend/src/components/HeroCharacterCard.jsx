const CHAR_IMG = 'https://res.cloudinary.com/dbtfi1rbi/image/upload/v1781816202/edited-photo_u8ia4l.png';

/* Static hero visual — replaces the old 3D court viewer. No cursor-driven
   movement or rotation; the character card stays fixed in place. */
export default function HeroCharacterCard() {
  return (
    <div className="hero-char-stage">
      <div className="hero-char-glow hero-char-glow-1" aria-hidden="true" />
      <div className="hero-char-glow hero-char-glow-2" aria-hidden="true" />

      <div className="hero-char-ball" aria-hidden="true" />

      <div className="hero-char-card">
        <img
          src={CHAR_IMG}
          alt="Tourtle — the Tourtle Tennis mascot, holding a racket"
          className="hero-char-img"
          loading="eager"
        />
      </div>

      <div className="hero-char-spot" aria-hidden="true" />
    </div>
  );
}
