import React, { useState } from 'react';
import { Mail, Sparkles, Heart } from 'lucide-react';
import { profileData } from '../data/profile';

export const Surprise: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { surprise } = profileData;

  return (
    <section className="section-container surprise-section">
      <div className="section-header">
        <span className="section-tag">a small surprise</span>
        <h2 className="section-title">One More Thing... 👀</h2>
        <p className="section-desc">{surprise.envelopeHint}</p>
      </div>

      <div className="surprise-box">
        {!isOpen ? (
          <div className="envelope-closed" onClick={() => setIsOpen(true)}>
            <div className="envelope-icon-wrap">
              <Mail size={44} className="mail-icon" />
              <span className="floating-heart-bubble">♡</span>
            </div>
            <p className="envelope-label">You have a small letter waiting</p>
            <button className="open-letter-btn" onClick={() => setIsOpen(true)}>
              <span>Open ♡</span>
              <Sparkles size={16} />
            </button>
          </div>
        ) : (
          <div className="letter-opened">
            <div className="letter-cloud-top">☁️ ✨ ☁️</div>
            <h3 className="letter-title">{surprise.messageTitle}</h3>
            <p className="letter-body">{surprise.messageText}</p>
            <div className="letter-signoff">
              <span>{surprise.signOff}</span>
              <Heart size={16} className="signoff-heart" />
            </div>
            <button className="close-letter-btn" onClick={() => setIsOpen(false)}>
              Fold it back up ☁️
            </button>
          </div>
        )}
      </div>
    </section>
  );
};