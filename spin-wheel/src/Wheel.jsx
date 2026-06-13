import { useState, useRef, useCallback, useEffect } from 'react';
import './Wheel.css';

const SEGMENTS = [
  { name: 'Chocolate', emoji: '🍫', color: '#FF6B6B' },
  { name: 'Biscuit', emoji: '🍪', color: '#FFD93D' },
  { name: 'Ice Cream', emoji: '🍦', color: '#6BCB77' },
  { name: 'Candy', emoji: '🍭', color: '#4D96FF' },
  { name: 'Cupcake', emoji: '🧁', color: '#FF6B9D' },
  { name: 'Donut', emoji: '🍩', color: '#C084FC' },
  { name: 'Toffee', emoji: '🍬', color: '#FB923C' },
  { name: 'Cake', emoji: '🍰', color: '#67E8F9' },
];

const SEGMENT_ANGLE = 360 / SEGMENTS.length;

function createSegmentPath(index, cx = 250, cy = 250, r = 215) {
  const startDeg = -90 + index * SEGMENT_ANGLE - SEGMENT_ANGLE / 2;
  const endDeg = -90 + index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
  const startRad = startDeg * Math.PI / 180;
  const endRad = endDeg * Math.PI / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = SEGMENT_ANGLE > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

export default function Wheel({ onWin }) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [dotCount, setDotCount] = useState(0);
  const currentRotationRef = useRef(0);
  const spinDurationRef = useRef(4000);
  const audioCtxRef = useRef(null);
  const dotIntervalRef = useRef(null);

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) audioCtxRef.current = new Ctor();
    }
    return audioCtxRef.current;
  }, []);

  const playTick = useCallback(() => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 800 + Math.random() * 400;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.04);
    } catch { }
  }, [getAudioContext]);

  const playVictory = useCallback(() => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = 'sine';
        const t = ctx.currentTime + i * 0.12;
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.start(t);
        osc.stop(t + 0.35);
      });
    } catch { }
  }, [getAudioContext]);

  const spin = useCallback(() => {
    if (spinning) return;

    setSpinning(true);

    const segmentIndex = Math.floor(Math.random() * SEGMENTS.length);
    const segmentCenter = segmentIndex * SEGMENT_ANGLE;
    const randomOffset = (Math.random() - 0.5) * (SEGMENT_ANGLE - 5);
    const targetAngle = segmentCenter + randomOffset;

    const currentMod = currentRotationRef.current % 360;
    let delta = targetAngle - currentMod;
    if (delta < 0) delta += 360;

    const fullSpins = (5 + Math.floor(Math.random() * 4)) * 360;
    const newRotation = currentRotationRef.current + fullSpins + delta;
    currentRotationRef.current = newRotation;
    setRotation(newRotation);

    spinDurationRef.current = 3500 + Math.random() * 1500;

    const tickInterval = setInterval(() => {
      playTick();
    }, 90);

    setDotCount(0);
    dotIntervalRef.current = setInterval(() => {
      setDotCount(prev => (prev + 1) % 4);
    }, 400);

    setTimeout(() => {
      clearInterval(tickInterval);
      clearInterval(dotIntervalRef.current);
      setSpinning(false);
      playVictory();
      if (onWin) onWin(reward);
    }, spinDurationRef.current + 100);
  }, [spinning, onWin, playTick, playVictory]);

  useEffect(() => {
    return () => {
      if (dotIntervalRef.current) clearInterval(dotIntervalRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  const transitionStyle = spinning
    ? `transform ${spinDurationRef.current}ms cubic-bezier(0.17, 0.67, 0.12, 0.99)`
    : 'none';

  return (
    <div className="wheel-container">
      <div className={`wheel-wrapper${spinning ? ' spinning' : ''}`}>
        <div className="pointer" />
        <svg viewBox="0 0 500 500" className="wheel-svg">
          <defs>
            <radialGradient id="hubGrad" cx="40%" cy="35%">
              <stop offset="0%" stopColor="#FFE066" />
              <stop offset="100%" stopColor="#FF8800" />
            </radialGradient>
            <filter id="shadow">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.25" />
            </filter>
          </defs>

          <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '250px 250px', transition: transitionStyle }}>
            <circle cx="250" cy="250" r="232" fill="#FFD700" stroke="#FFA500" strokeWidth="4" />
            <circle cx="250" cy="250" r="225" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeDasharray="10 7" />

            {SEGMENTS.map((seg, i) => (
              <g key={i}>
                <path d={createSegmentPath(i)} fill={seg.color} stroke="#FFF" strokeWidth="3" filter="url(#shadow)" />
                <path d={createSegmentPath(i)} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
              </g>
            ))}

            {SEGMENTS.map((seg, i) => {
              const midAngleRad = (-90 + i * SEGMENT_ANGLE) * Math.PI / 180;
              const emojiR = 138;
              const nameR = 176;
              const emojiX = 250 + emojiR * Math.cos(midAngleRad);
              const emojiY = 250 + emojiR * Math.sin(midAngleRad);
              const nameX = 250 + nameR * Math.cos(midAngleRad);
              const nameY = 250 + nameR * Math.sin(midAngleRad);

              return (
                <g key={`label-${i}`}>
                  <text
                    x={emojiX}
                    y={emojiY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="28"
                    style={{ userSelect: 'none', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.2))' }}
                  >
                    {seg.emoji}
                  </text>
                  <text
                    x={nameX}
                    y={nameY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="13"
                    fill="#FFF"
                    fontWeight="600"
                    fontFamily="inherit"
                    style={{ userSelect: 'none', textShadow: '1px 1px 3px rgba(0,0,0,0.4)' }}
                  >
                    {seg.name}
                  </text>
                </g>
              );
            })}

            <circle cx="250" cy="250" r="52" fill="none" stroke="#FFD700" strokeWidth="2.5" strokeDasharray="7 5" />
            <circle cx="250" cy="250" r="45" fill="#FFD700" stroke="#FFA500" strokeWidth="3" />
            <circle cx="250" cy="250" r="38" fill="url(#hubGrad)" />
            <circle cx="236" cy="238" r="10" fill="rgba(255,255,255,0.3)" />

            <text
              x="250"
              y="252"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="24"
              fill="#FFF"
              fontWeight="700"
              fontFamily="inherit"
              style={{ userSelect: 'none', textShadow: '1px 1px 3px rgba(0,0,0,0.3)' }}
            >
              ★
            </text>
          </g>
        </svg>
      </div>

      <button
        className={`spin-btn${spinning ? ' spin-btn-spinning' : ''}`}
        onClick={spin}
        disabled={spinning}
      >
        <span className="spin-text">
          {spinning ? `Spinning${'.'.repeat(dotCount)}` : 'SPIN'}
        </span>
      </button>
    </div>
  );
}
