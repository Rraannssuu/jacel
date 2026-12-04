import React from 'react';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { MoodSelector } from './components/MoodSelector'; // 👈 1. Import it
import { Playlist } from './components/Playlist';
import { Gallery } from './components/Gallery';
import { Surprise } from './components/Surprise';
import { Footer } from './components/Footer';

export const App: React.FC = () => {
  return (
    <div className="app-layout">
      <div className="bg-bubbles" aria-hidden="true">
        <div className="bubble bubble-1"></div>
        <div className="bubble bubble-2"></div>
        <div className="bubble bubble-3"></div>
      </div>

      <main>
        <Hero />
        <About />
        <MoodSelector /> {/* 👈 2. Add it here */}
        <Playlist />
        <Gallery />
        <Surprise />
      </main>

      <Footer />
    </div>
  );
};

export default App;