import { useEffect, useRef, useState } from 'react';

const GREETING = "Hey! I'm your Tourtle Tennis assistant 🎾 Ask me anything about tennis — rules, scoring, grips, serve mechanics, volleys, you name it. English ya Hindi, dono mein puchh sakte ho!";

const MAX_SIZE = 2; // 0 = normal, 1 = large, 2 = extra-large

export default function TennisChatbot() {
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const [showLabel, setShowLabel] = useState(false);
  const [messages, setMessages] = useState([{ role: 'bot', text: GREETING }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sizeLevel, setSizeLevel] = useState(0);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  /* Flash the "Ask Tourtle" label a moment after load to draw the eye,
     then again periodically until the user has opened the chat once. */
  useEffect(() => {
    if (everOpened) return;
    const showTimer = setTimeout(() => setShowLabel(true), 1200);
    const hideTimer = setTimeout(() => setShowLabel(false), 6000);
    return () => { clearTimeout(showTimer); clearTimeout(hideTimer); };
  }, [everOpened]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      setEverOpened(true);
      setShowLabel(false);
    }
  }, [open]);

  /* ESC closes the panel; page scroll is never locked */
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  async function sendMessage(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const history = messages.map(m => ({ role: m.role, text: m.text }));
    setMessages(m => [...m, { role: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const base = import.meta.env.VITE_API_BASE_URL ?? '';
      const res = await fetch(base + '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');
      setMessages(m => [...m, { role: 'bot', text: data.reply }]);
    } catch (err) {
      setMessages(m => [...m, {
        role: 'bot',
        text: "Sorry, I couldn't reach the assistant right now. Please try again in a moment.",
        isError: true,
      }]);
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    setMessages([{ role: 'bot', text: GREETING }]);
  }

  function growPanel() {
    setSizeLevel(s => Math.min(s + 1, MAX_SIZE));
  }

  function shrinkPanel() {
    setSizeLevel(s => Math.max(s - 1, 0));
  }

  const sizeClass = sizeLevel === 1 ? 'size-lg' : sizeLevel === 2 ? 'size-xl' : '';

  return (
    <>
      <button
        className={`chatbot-fab ${open ? 'is-open' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-label={open ? 'Close tennis assistant' : 'Open tennis assistant'}
        aria-expanded={open}
      >
        {open ? <CloseIcon /> : <ChatBubbleIcon />}
        {!open && !everOpened && <span className="chatbot-fab-badge" aria-hidden="true" />}
      </button>
      {showLabel && <span className="chatbot-fab-label" aria-hidden="true">Ask Tourtle</span>}

      {open && (
        <div className={`chatbot-panel ${sizeClass}`} role="dialog" aria-modal="false" aria-label="Tennis assistant chat">
          <div className="chatbot-header">
            <div className="chatbot-header-avatar"><BallIcon /></div>
            <div className="chatbot-header-copy">
              <span className="chatbot-header-title">Tourtle Assistant</span>
              <span className="chatbot-header-sub">Tennis questions, answered</span>
            </div>
            <div className="chatbot-header-actions">
              <button
                className="chatbot-icon-btn chatbot-resize-btn"
                onClick={shrinkPanel}
                disabled={sizeLevel <= 0}
                aria-label="Zoom out — make chat window smaller"
                title="Zoom out"
              >
                <ZoomOutIcon />
              </button>
              <button
                className="chatbot-icon-btn chatbot-resize-btn"
                onClick={growPanel}
                disabled={sizeLevel >= MAX_SIZE}
                aria-label="Zoom in — make chat window bigger"
                title="Zoom in"
              >
                <ZoomInIcon />
              </button>
              <button className="chatbot-icon-btn" onClick={clearChat} aria-label="Clear chat" title="Clear chat">
                <ClearIcon />
              </button>
              <button className="chatbot-icon-btn" onClick={() => setOpen(false)} aria-label="Close">
                <CloseIcon />
              </button>
            </div>
          </div>

          <div className="chatbot-messages" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chatbot-msg ${m.role} ${m.isError ? 'is-error' : ''}`}>
                {m.role === 'bot' && <div className="chatbot-msg-avatar"><BallIcon /></div>}
                <div className="chatbot-bubble">{m.text}</div>
              </div>
            ))}
            {loading && (
              <div className="chatbot-msg bot">
                <div className="chatbot-msg-avatar"><BallIcon /></div>
                <div className="chatbot-bubble chatbot-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
          </div>

          <form className="chatbot-input-row" onSubmit={sendMessage}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about a rule, grip, or shot…"
              aria-label="Ask the tennis assistant"
              disabled={loading}
            />
            <button type="submit" className="chatbot-send" disabled={loading || !input.trim()} aria-label="Send">
              <SendIcon />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

/* ─ Icons ─ */
function BallIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" width="22" height="22">
      <circle cx="12" cy="12" r="10" fill="#CDDC39" stroke="#AFB42B" strokeWidth="1" />
      <path d="M4.5 6.5C7 9 7 15 4.5 17.5" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M19.5 6.5C17 9 17 15 19.5 17.5" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
function ChatBubbleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" width="26" height="26">
      <path
        d="M4 12.2C4 7.7 7.8 4.5 12 4.5s8 3.2 8 7.7c0 4.5-3.8 7.7-8 7.7-.97 0-1.9-.14-2.76-.4L5 21l1.1-3.6C4.8 16 4 14.2 4 12.2z"
        fill="var(--primary)"
      />
      <circle cx="8.4" cy="12.1" r="1.25" fill="#fff" />
      <circle cx="12"   cy="12.1" r="1.25" fill="#fff" />
      <circle cx="15.6" cy="12.1" r="1.25" fill="#fff" />
    </svg>
  );
}
function ClearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="16" height="16">
      <path d="M4 7h16" />
      <path d="M9 7V4.5a1 1 0 011-1h4a1 1 0 011 1V7" />
      <path d="M6 7l1 12.5a1.5 1.5 0 001.5 1.5h7a1.5 1.5 0 001.5-1.5L18 7" />
      <line x1="10" y1="11" x2="10" y2="16" />
      <line x1="14" y1="11" x2="14" y2="16" />
    </svg>
  );
}
function ZoomInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="16" height="16">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <line x1="10.5" y1="7.5" x2="10.5" y2="13.5" />
      <line x1="7.5" y1="10.5" x2="13.5" y2="10.5" />
      <line x1="15.5" y1="15.5" x2="20" y2="20" />
    </svg>
  );
}
function ZoomOutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="16" height="16">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <line x1="7.5" y1="10.5" x2="13.5" y2="10.5" />
      <line x1="15.5" y1="15.5" x2="20" y2="20" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" width="20" height="20">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="18" height="18">
      <path d="M3 11l18-8-8 18-2.5-7.5L3 11z" />
    </svg>
  );
}
