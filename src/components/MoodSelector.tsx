import React, { useState, useRef, useEffect } from 'react';
import { 
  Smile, 
  Coffee, 
  BookOpen, 
  Moon, 
  Play, 
  Pause, 
  Mic, 
  Square, 
  RotateCcw, 
  Send, 
  Sparkles, 
  Volume2,
  Heart,
  Loader2
} from 'lucide-react';

interface MoodOption {
  id: string;
  emoji: string;
  label: string;
  icon: React.ReactNode;
  title: string;
  text: string;
  hasVoiceNote?: boolean;
}

const moodOptions: MoodOption[] = [
  {
    id: 'happy',
    emoji: '🌸',
    label: 'Good day!',
    icon: <Smile size={18} />,
    title: 'Love to see you smiling! ૮ ˶ᵔ ᵕ ᵔ˶ ა',
    text: "Keep that radiant energy going! Whatever made today great, I hope tomorrow doubles it. Always here cheering you on ♡",
  },
  {
    id: 'stressed',
    emoji: '📚',
    label: 'Exams & Readings',
    icon: <BookOpen size={18} />,
    title: 'One reading at a time, future psychologist 🧠✨',
    text: "Take a deep breath and loosen your shoulders. Psychology is a marathon, not a sprint. Remember to drink water and take real 10-minute breaks!",
  },
  {
    id: 'tired',
    emoji: '😴',
    label: 'Drained / Low energy',
    icon: <Moon size={18} />,
    title: 'You survived today. Now rest ☁️',
    text: "You don't need to be productive right now. Put your phone face-down, crawl under the warm blanket, and give your mind the peaceful rest it deserves.",
    hasVoiceNote: true, // 👈 Voice note enabled ONLY for this mood!
  },
  {
    id: 'chill',
    emoji: '☕',
    label: 'Just chilling',
    icon: <Coffee size={18} />,
    title: 'Cozy vibes only ☕',
    text: "Slow, calm moments are the sweetest. Plug in some good music, make yourself a warm drink, and enjoy doing whatever you feel like doing.",
  },
];

export const MoodSelector: React.FC = () => {
  const [selectedMood, setSelectedMood] = useState<MoodOption>(moodOptions[0]);
  
  // Voice note fetched from your Discord #to-ja channel
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceTimestamp, setVoiceTimestamp] = useState<string | null>(null);
  const [isLoadingVoice, setIsLoadingVoice] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Her recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [herAudioBlob, setHerAudioBlob] = useState<Blob | null>(null);
  const [herAudioUrl, setHerAudioUrl] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);

  // Fetch the latest voice note from your #to-ja channel on mount
  useEffect(() => {
    setIsLoadingVoice(true);
    fetch('/api/get-voice')
      .then((res) => res.json())
      .then((data) => {
        if (data?.audioUrl) {
          setVoiceUrl(data.audioUrl);
          if (data.timestamp) {
            const date = new Date(data.timestamp);
            setVoiceTimestamp(
              date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
            );
          }
        }
      })
      .catch(() => {
        // Fallback to local audio if offline
        setVoiceUrl('/audio/mood-drained.mp3');
      })
      .finally(() => {
        setIsLoadingVoice(false);
      });
  }, []);

  // Reload audio element whenever a new voiceUrl is set
  useEffect(() => {
    if (audioRef.current && voiceUrl) {
      audioRef.current.load();
    }
  }, [voiceUrl]);

  const handleSelectMood = (mood: MoodOption) => {
    setSelectedMood(mood);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const togglePlayVoiceNote = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.error("Audio playback error:", err);
          alert("Couldn't play the voice note. Please make sure you posted one in #to-ja!");
        });
    }
  };

  // Start recording her voice
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      mediaRecorderRef.current = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const type = mediaRecorderRef.current?.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type });
        setHerAudioBlob(blob);
        setHerAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      alert("Microphone permission was denied or isn't supported on this browser.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  const resetRecording = () => {
    setHerAudioUrl(null);
    setHerAudioBlob(null);
    setRecordingSeconds(0);
    setSendSuccess(false);
  };

  // Sends her recording directly to your #from-ja channel via webhook
  const sendRecording = async () => {
    if (!herAudioBlob) return;
    setIsSending(true);

    try {
      const extension = herAudioBlob.type.includes('mp4') ? 'mp4' : 'webm';
      const formData = new FormData();
      formData.append('file', herAudioBlob, `ja-voice-${Date.now()}.${extension}`);
      formData.append(
        'content',
        `🌸 **Ja just sent you a voice note!**\n💭 Mood tag: *${selectedMood.label}*`
      );

      const res = await fetch('/api/send-voice', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Failed');

      setSendSuccess(true);
    } catch {
      alert("Couldn't send the note. Please check your connection or webhook!");
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  return (
    <section className="section-container mood-section">
      <div className="section-header">
        <span className="section-tag">check-in</span>
        <h2 className="section-title">How Was Your Day? ☁️</h2>
        <p className="section-desc">Tap whatever fits your mood right now.</p>
      </div>

      {/* Mood Buttons Grid */}
      <div className="mood-buttons-grid">
        {moodOptions.map((mood) => (
          <button
            key={mood.id}
            className={`mood-button ${selectedMood.id === mood.id ? 'active' : ''}`}
            onClick={() => handleSelectMood(mood)}
          >
            <span className="mood-emoji">{mood.emoji}</span>
            <span className="mood-label">{mood.label}</span>
          </button>
        ))}
      </div>

      {/* Comfort Card */}
      <div className="mood-card">
        <h3 className="mood-card-title">{selectedMood.title}</h3>
        <p className="mood-card-text">{selectedMood.text}</p>

        {/* 🎧 Voice player appears ONLY on the Drained/Tired mood! */}
        {selectedMood.hasVoiceNote && (
          <div className="drained-voice-box">
            <div className="drained-voice-badge">
              <Heart size={12} />
              <span>A voice memo for when you're tired</span>
              {voiceTimestamp && <span className="voice-date-tag">({voiceTimestamp})</span>}
              <Heart size={12} />
            </div>

            {isLoadingVoice ? (
              <div className="voice-loading-state">
                <Loader2 size={18} className="spinner" />
                <span>Checking for his latest voice note...</span>
              </div>
            ) : voiceUrl ? (
              <div className="voice-note-player">
                <audio
                  ref={audioRef}
                  src={voiceUrl}
                  preload="auto"
                  onEnded={() => setIsPlaying(false)}
                />

                <button
                  onClick={togglePlayVoiceNote}
                  className={`voice-play-btn ${isPlaying ? 'playing' : ''}`}
                  aria-label={isPlaying ? 'Pause' : 'Play voice memo'}
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
                </button>

                <div className="voice-info">
                  <span className="voice-title">
                    <Volume2 size={14} /> Soft Reminder
                  </span>
                  <span className="voice-sub">
                    {isPlaying ? 'Playing... 🎧' : 'Tap to hear my voice ♡'}
                  </span>
                </div>

                <div className="mini-equalizer" aria-hidden="true">
                  <span className={isPlaying ? 'eq-bar animate' : 'eq-bar'}></span>
                  <span className={isPlaying ? 'eq-bar animate delay-1' : 'eq-bar'}></span>
                  <span className={isPlaying ? 'eq-bar animate delay-2' : 'eq-bar'}></span>
                  <span className={isPlaying ? 'eq-bar animate delay-3' : 'eq-bar'}></span>
                </div>
              </div>
            ) : (
              <p className="no-voice-note">No voice note uploaded yet in #to-ja ☁️</p>
            )}
          </div>
        )}

        {/* Reply Section: Her Voice Recorder */}
        <div className="her-reply-section">
          <div className="reply-divider">
            <span>✨ or leave a quick voice note for me ✨</span>
          </div>

          {!herAudioUrl ? (
            <div className="record-controls">
              {!isRecording ? (
                <button className="start-record-btn" onClick={startRecording}>
                  <Mic size={18} />
                  <span>Tap to Record a Note</span>
                </button>
              ) : (
                <div className="recording-active-box">
                  <span className="record-pulse-dot"></span>
                  <span className="recording-timer">
                    00:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds}
                  </span>
                  <button className="stop-record-btn" onClick={stopRecording}>
                    <Square size={16} fill="currentColor" />
                    <span>Done</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Local Preview Player: She listens to her recording before sending! */
            <div className="preview-audio-container">
              <p className="preview-label">🎧 Your recorded voice note (Listen before sending):</p>
              <audio src={herAudioUrl} controls className="her-preview-player" />

              {!sendSuccess ? (
                <div className="preview-action-row">
                  <button
                    className="rerecord-btn"
                    onClick={resetRecording}
                    disabled={isSending}
                  >
                    <RotateCcw size={15} />
                    <span>Re-record</span>
                  </button>
                  <button
                    className="send-record-btn"
                    onClick={sendRecording}
                    disabled={isSending}
                  >
                    <Send size={15} />
                    <span>{isSending ? 'Sending...' : 'Send to Me ♡'}</span>
                  </button>
                </div>
              ) : (
                <div className="sent-success-box">
                  <Sparkles size={16} />
                  <span>Got your voice note! It made my day ♡</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};