import React, { useState } from 'react';
import { User, School, BookOpen, Compass, Heart, Cloud, Music, Sparkles, Star } from 'lucide-react';
import { profileData } from '../data/profile';

export const About: React.FC = () => {
  const { about, littleThings } = profileData;
  const [likedCard, setLikedCard] = useState<number | null>(null);

  const aboutCards = [
    {
      label: 'Name',
      value: about.name,
      badge: "🌸 that's her!",
      icon: <User size={18} />,
    },
    {
      label: 'School',
      value: about.school,
      badge: '🏫 campus life',
      icon: <School size={18} />,
    },
    {
      label: 'Course',
      value: about.course,
      badge: '📚 hard worker',
      icon: <BookOpen size={18} />,
    },
    {
      label: 'Dream',
      value: about.dream,
      badge: '⭐ future healer',
      icon: <Compass size={18} />,
    },
  ];

  const handleHeartReaction = (idx: number) => {
    setLikedCard(idx);
    setTimeout(() => setLikedCard(null), 1000);
  };

  return (
    <section id="about-section" className="section-container about-section-enhanced">
      {/* Decorative Floating Badges */}
      <div className="section-header">
        <div className="cute-pill-tag">
          <Sparkles size={12} className="tag-sparkle" />
          <span>a tiny intro</span>
          <Sparkles size={12} className="tag-sparkle" />
        </div>
        <h2 className="section-title">
          About You <span className="title-kaomoji">૮ ˶ᵔ ᵕ ᵔ˶ ა</span>
        </h2>
        <p className="section-desc">Just a few of the sweet things I know so far ☁️</p>
      </div>

      {/* 4 About Cards with Washi Tape and Mini Badges */}
      <div className="about-grid">
        {aboutCards.map((card, idx) => (
          <div key={idx} className="info-card cute-card-item">
            {/* Cute Pastel Washi Tape */}
            <div className={`card-washi-tape tape-pattern-${idx + 1}`} aria-hidden="true"></div>

            <div className="info-card-header">
              <span className="info-icon">{card.icon}</span>
              <div className="info-header-texts">
                <span className="info-label">{card.label}</span>
                <span className="info-micro-tag">{card.badge}</span>
              </div>
            </div>

            <p className="info-value">{card.value}</p>

            {/* Sparkle corner decoration */}
            <div className="card-corner-star" aria-hidden="true">
              <Star size={11} />
            </div>
          </div>
        ))}
      </div>

      {/* Little Things Section (3 interactive fluffy cards) */}
      <div className="little-things-wrapper">
        {/* Ribbon Header */}
        <div className="little-ribbon-tag">
          <span>🎀 Little Notes For You ☁️</span>
        </div>

        <div className="sub-header">
          <h3 className="sub-title">Little Things ♡</h3>
          <p className="sub-desc">Simple favorites and comforting bits that make me smile.</p>
        </div>

        <div className="little-things-grid">
          {littleThings.map((thing, idx) => (
            <div
              key={idx}
              className="little-card interactive-little-card"
              onClick={() => handleHeartReaction(idx)}
              title="Tap to show some love!"
            >
              <div className="little-icon-box">
                {idx === 0 && <Cloud size={20} className="icon-blue" />}
                {idx === 1 && <Music size={20} className="icon-purple" />}
                {idx === 2 && <Heart size={20} className="icon-pink" />}
              </div>

              <h4 className="little-title">{thing.title}</h4>
              <p className="little-detail">{thing.detail}</p>

              {/* Heart reaction badge */}
              <div className="card-heart-tap-hint">
                <Heart size={13} className="tap-heart-icon" />
                <span>tap card</span>
              </div>

              {/* Floating Heart Pop Animation on click */}
              {likedCard === idx && (
                <div className="pop-heart-floater" aria-hidden="true">
                  ♡
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};