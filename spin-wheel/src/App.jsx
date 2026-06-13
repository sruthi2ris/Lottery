import { useState, useCallback, useEffect } from 'react';
import Wheel from './Wheel';
import './App.css';

const REWARDS = [
  { name: 'Chocolate', emoji: '🍫' },
  { name: 'Biscuit', emoji: '🍪' },
  { name: 'Ice Cream', emoji: '🍦' },
  { name: 'Candy', emoji: '🍭' },
  { name: 'Cupcake', emoji: '🧁' },
  { name: 'Donut', emoji: '🍩' },
  { name: 'Toffee', emoji: '🍬' },
  { name: 'Cake', emoji: '🍰' },
];

function Confetti({ active }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (!active) {
      setParticles([]);
      return;
    }
    const colors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF6B9D', '#C084FC', '#FB923C', '#67E8F9', '#FFD700', '#FF4757'];
    const items = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.3,
      duration: 1.5 + Math.random() * 2,
      size: 6 + Math.random() * 10,
      rotation: Math.random() * 360,
      shape: Math.random() > 0.5 ? '50%' : '2px',
    }));
    setParticles(items);
  }, [active]);

  if (!active || particles.length === 0) return null;

  return (
    <div className="confetti-container">
      {particles.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            width: `${p.size}px`,
            height: `${p.size * (p.shape === '50%' ? 1 : 0.5)}px`,
            borderRadius: p.shape,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [selectedReward, setSelectedReward] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [rewardCounts, setRewardCounts] = useState({});
  const [showCheer, setShowCheer] = useState(false);

  const handleWin = useCallback((reward) => {
    setSelectedReward(reward);
    setShowConfetti(true);
    setShowCheer(true);
    setRewardCounts(prev => ({
      ...prev,
      [reward.name]: (prev[reward.name] || 0) + 1,
    }));
    setTimeout(() => setShowConfetti(false), 3500);
    setTimeout(() => setShowCheer(false), 3000);
  }, []);

  const handleRestart = useCallback(() => {
    setSelectedReward(null);
    setShowConfetti(false);
    setShowCheer(false);
  }, []);

  return (
    <div className="app">
      <Confetti active={showConfetti} />

      <h1 className="app-title">🎡 Spin the Wheel!</h1>
      <p className="app-subtitle">Spin to win a delicious treat! 🎉</p>

      <div className="reward-counter">
        {REWARDS.map(r => (
          <div key={r.name} className="reward-counter-item">
            <span className="emoji">{r.emoji}</span>
            <span className="count">{rewardCounts[r.name] || 0}</span>
          </div>
        ))}
      </div>

      <Wheel onWin={handleWin} />

      {selectedReward && (
        <div className="result-container">
          <div className="result-card">
            <span className="reward-emoji">{selectedReward.emoji}</span>
            <div className="reward-text">
              🎉 You won a {selectedReward.name}! 🎉
              {showCheer && <span>Great job!</span>}
            </div>
          </div>
          {showCheer && <div className="cheer-character">🎊🥳🎊</div>}
        </div>
      )}

      {selectedReward && (
        <button className="restart-btn" onClick={handleRestart}>
          🔄 Play Again
        </button>
      )}
    </div>
  );
}
