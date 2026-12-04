import React from 'react';
import { Music2, Play, Sparkles } from 'lucide-react';
import { profileData } from '../data/profile';

export const Playlist: React.FC = () => {
  const getEmbedUrl = (rawUrl: string) => {
    if (!rawUrl || rawUrl.includes('YOUR_SPOTIFY')) return null;

    // Handles standard open.spotify.com URLs and converts them to embed links
    try {
      if (rawUrl.includes('open.spotify.com/embed/')) {
        return rawUrl;
      }
      return rawUrl.replace('open.spotify.com/', 'open.spotify.com/embed/');
    } catch {
      return null;
    }
  };

  const embedUrl = getEmbedUrl(profileData.spotifyPlaylist);

  return (
    <section className="section-container">
      <div className="section-header">
        <span className="section-tag">tunes & vibes</span>
        <h2 className="section-title">♡ A Playlist for You</h2>
        <p className="section-desc">Some songs I thought you'd like.</p>
      </div>

      <div className="playlist-card-container">
        {/* Soft pastel ribbon banner */}
        <div className="card-top-decoration">
          <span>🎧 Baddie Energy ☁️</span>
        </div>

        {embedUrl ? (
          <div className="spotify-iframe-wrapper">
            <iframe
              src={embedUrl}
              width="100%"
              height="352"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              title="Spotify Playlist"
              className="spotify-frame"
            />
          </div>
        ) : (
          /* Cute Placeholder Player if link is missing or not configured */
          <div className="placeholder-player">
            <div className="vinyl-record">
              <div className="vinyl-center">
                <Music2 size={24} className="vinyl-icon" />
              </div>
            </div>
            <div className="placeholder-info">
              <div className="audio-wave">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>
              <h4>Waiting for your playlist...</h4>
              <p>
                Add your Spotify playlist link inside <code>src/data/profile.ts</code> to display your
                favorite songs!
              </p>
              <div className="mini-player-tag">
                <Play size={12} fill="currentColor" /> Ready to play
              </div>
            </div>
          </div>
        )}

        <div className="playlist-footer-note">
          <Sparkles size={14} />
          <span>Plug in your earphones & take it easy</span>
          <Sparkles size={14} />
        </div>
      </div>
    </section>
  );
};