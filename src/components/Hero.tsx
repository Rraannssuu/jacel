import React, { useState } from 'react';
import { Sparkles, Heart, ChevronDown } from 'lucide-react';
import { profileData } from '../data/profile';

interface FloatingSparkle {
  id: number;
  x: number;
  emoji: string;
}

export const Hero: React.FC = () => {
  const [sparkleCount, setSparkleCount] = useState(0);
  const [popSparkles, setPopSparkles] = useState<FloatingSparkle[]>([]);

  // List of floating Cinnamoroll SVGs in the background
  const cinnamorollDecorations = [
    {
      id: 1,
      src: './pics/1.svg',
      className: 'floating-cinna cinna-top-left',
      alt: 'Floating Cinnamoroll 1',
    },
    {
      id: 2,
      src: './pics/1.svg',
      className: 'floating-cinna cinna-top-right',
      alt: 'Floating Cinnamoroll 2',
    },
    {
      id: 3,
      src: './pics/1.svg',
      className: 'floating-cinna cinna-bottom-left',
      alt: 'Floating Cinnamoroll 3',
    },
    {
      id: 4,
      src: './pics/1.svg',
      className: 'floating-cinna cinna-bottom-right',
      alt: 'Floating Cinnamoroll 4',
    },
  ];

  const handleScrollDown = () => {
    const aboutSection = document.getElementById('about-section');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSparkleClick = (e: React.MouseEvent) => {
    setSparkleCount((prev) => prev + 1);
    const newSparkle: FloatingSparkle = {
      id: Date.now(),
      x: Math.random() * 60 - 30,
      emoji: ['✨', '☁️', '♡', '⭐', '🌸'][Math.floor(Math.random() * 5)],
    };

    setPopSparkles((prev) => [...prev, newSparkle]);

    setTimeout(() => {
      setPopSparkles((prev) => prev.filter((item) => item.id !== newSparkle.id));
    }, 1200);
  };

  return (
    <header className="hero-section">
      {/* Floating Cinnamoroll SVGs in Background */}
      {cinnamorollDecorations.map((cinna) => (
        <img
          key={cinna.id}
          src={cinna.src}
          alt={cinna.alt}
          className={cinna.className}
          onError={(e) => {
            // Hides cleanly if the SVG isn't downloaded yet
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      ))}

      {/* Decorative Floating Clouds and Stars */}
      <div className="floating-cloud cloud-1" aria-hidden="true">☁️</div>
      <div className="floating-cloud cloud-2" aria-hidden="true">☁️</div>
      <div className="floating-cloud cloud-3" aria-hidden="true">☁️</div>
      <div className="floating-item star-1" aria-hidden="true">✨</div>
      <div className="floating-item star-2" aria-hidden="true">⭐</div>
      <div className="floating-item heart-1" aria-hidden="true">♡</div>
      <div className="floating-item heart-2" aria-hidden="true">🌸</div>

      <div className="hero-container">
        {/* Cinnamoroll Avatar Structure */}
        <div className="hero-avatar-wrapper">
          <div className="bunny-ear ear-left">
            <span className="ear-blush"></span>
          </div>
          <div className="bunny-ear ear-right">
            <span className="ear-blush"></span>
          </div>

          <div className="cinnamoroll-tail" title="fluffy curly tail">🍥</div>

          <div className="avatar-frame">
            <img
              src={profileData.avatarUrl}
              alt={profileData.herName}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';
              }}
            />
          </div>

          <div className="cinnamoroll-bowtie" aria-hidden="true">
            <div className="bow-wing bow-left"></div>
            <div className="bow-center"></div>
            <div className="bow-wing bow-right"></div>
          </div>

          <div className="avatar-cloud-badge">☁️</div>
        </div>

        {/* Fluffy Cloud Base */}
        <div className="avatar-cloud-pedestal" aria-hidden="true">
          <span>☁️ ⋆｡°✩ ☁️</span>
        </div>

        {/* Little Kaomoji Badge */}
        <div className="kaomoji-badge">
          <span>૮꒰ ˶• ༝ •˶꒱ა ♡</span>
        </div>

        {/* Top Mini Pill */}
        <div className="hero-badge">
          <Sparkles size={14} className="badge-icon-blue" />
          <span>a tiny peaceful corner for you</span>
          <Heart size={14} className="badge-icon-pink" />
        </div>

        <h1 className="hero-title">
          Hi, <span className="highlight-name">{profileData.herName}</span> ♡
        </h1>

        <p className="hero-subtitle">{profileData.heroSubtitle}</p>

        {/* Actions Buttons */}
        <div className="hero-actions">
          <button onClick={handleScrollDown} className="explore-btn" aria-label="Explore the page">
            <span>Explore ♡</span>
            <ChevronDown size={18} className="arrow-icon" />
          </button>

          <div className="sparkle-clicker-wrapper">
            <button
              onClick={handleSparkleClick}
              className="sparkle-shower-btn"
              title="Click to send sparkles!"
            >
              <span>✨ Tap for Sparkles</span>
              {sparkleCount > 0 && <span className="sparkle-counter">+{sparkleCount}</span>}
            </button>

            {popSparkles.map((sparkle) => (
              <span
                key={sparkle.id}
                className="burst-sparkle"
                style={{ transform: `translateX(${sparkle.x}px)` }}
              >
                {sparkle.emoji}
              </span>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};