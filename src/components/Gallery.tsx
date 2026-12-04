import React, { useState } from 'react';
import { Image as ImageIcon, Sparkles } from 'lucide-react';
import { profileData } from '../data/profile';

// Soft pastel demo images for when local files aren't placed yet
const fallbackImages = [
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&auto=format&fit=crop&q=80',
];

export const Gallery: React.FC = () => {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  return (
    <section className="section-container">
      <div className="section-header">
        <span className="section-tag">snapshots</span>
        <h2 className="section-title">Little Gallery ☁️</h2>
        <p className="section-desc">Pretty polaroids and little moments.</p>
      </div>

      <div className="gallery-grid">
        {profileData.gallery.map((item, idx) => (
          <div
            key={item.id}
            className={`polaroid-card tilt-${(idx % 3) + 1}`}
            onClick={() => setSelectedPhoto(item.image)}
          >
            <div className="tape-deco" />
            <div className="polaroid-img-wrapper">
              <img
                src={item.image}
                alt={item.caption}
                loading="lazy"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = fallbackImages[idx % fallbackImages.length];
                }}
              />
            </div>
            <div className="polaroid-caption">
              <span>{item.caption}</span>
              <Sparkles size={12} className="caption-sparkle" />
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox / Zoom Modal on click */}
      {selectedPhoto && (
        <div className="modal-backdrop" onClick={() => setSelectedPhoto(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedPhoto}
              alt="Expanded polaroid"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = fallbackImages[0];
              }}
            />
            <button className="modal-close-btn" onClick={() => setSelectedPhoto(null)}>
              ✕
            </button>
          </div>
        </div>
      )}
    </section>
  );
};