import React from 'react';
import { Heart, Cloud } from 'lucide-react';
import { profileData } from '../data/profile';

export const Footer: React.FC = () => {
  return (
    <footer className="cute-footer">
      <div className="footer-clouds" aria-hidden="true">
        <span>☁️</span>
        <span>☁️</span>
        <span>☁️</span>
      </div>
      <p className="footer-main-text">
        Made with <Heart size={14} className="footer-heart" /> for {profileData.herName}
      </p>
      <p className="footer-sub-text">
        Always remember to smile and be kind to yourself ☁️
      </p>
    </footer>
  );
};