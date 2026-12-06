import React, { useState, useRef, useEffect } from 'react';
import { Camera, Sparkles, Download, RotateCcw, Heart, Check, ArrowRight } from 'lucide-react';

export const Photobooth: React.FC = () => {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  
  // Step tracking: 1, 2, or 3
  const [currentStep, setCurrentStep] = useState(1);
  const [capturedShots, setCapturedShots] = useState<string[]>([]);
  const [pendingShot, setPendingShot] = useState<string | null>(null);

  const [finalStripUrl, setFinalStripUrl] = useState<string | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // 1. Start Camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCapturedShots([]);
      setPendingShot(null);
      setCurrentStep(1);
      setFinalStripUrl(null);
      setIsSaved(false);
      setIsCameraOpen(true);
    } catch (err) {
      console.error('Camera access error:', err);
      alert('Camera access was denied or is blocked by your browser settings.');
    }
  };

  // 2. Attach video stream when camera opens or when returning from review
  useEffect(() => {
    if (isCameraOpen && !pendingShot && streamRef.current && videoRef.current) {
      const video = videoRef.current;
      video.srcObject = streamRef.current;
      video.muted = true;
      video.playsInline = true;

      video.onloadedmetadata = () => {
        video.play().catch((e) => console.log('Video play error:', e));
      };
    }
  }, [isCameraOpen, pendingShot]);

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
    setCountdown(null);
  };

  // 3. Take Single Shot with Countdown
  const triggerSnapCountdown = () => {
    let timer = 3;
    setCountdown(timer);

    const interval = setInterval(() => {
      timer -= 1;
      if (timer > 0) {
        setCountdown(timer);
      } else {
        clearInterval(interval);
        setCountdown(null);

        // Flash and capture
        setIsFlashing(true);
        setTimeout(() => setIsFlashing(false), 250);

        const shot = captureSingleFrame();
        if (shot) {
          setPendingShot(shot); // Transitions to Review screen!
        }
      }
    }, 1000);
  };

  // Grab single video frame
  const captureSingleFrame = (): string => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return '';

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Mirror image so selfie view is natural
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL('image/jpeg', 0.95);
  };

  // 4. Review Decisions
  const handleRetakeShot = () => {
    setPendingShot(null); // Goes straight back to live camera for the same shot!
  };

  const handleKeepShot = () => {
    if (!pendingShot) return;

    const updated = [...capturedShots, pendingShot];
    setCapturedShots(updated);
    setPendingShot(null);

    if (currentStep < 3) {
      setCurrentStep((prev) => prev + 1); // Move to next pose
    } else {
      // All 3 shots approved!
      stopCamera();
      renderFinalPhotoStrip(updated);
    }
  };

  // Center-crop helper to prevent stretching
  const drawImageCover = (
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    radius = 10
  ) => {
    const imgRatio = img.width / img.height;
    const targetRatio = w / h;
    let sX = 0,
      sY = 0,
      sW = img.width,
      sH = img.height;

    if (imgRatio > targetRatio) {
      sW = img.height * targetRatio;
      sX = (img.width - sW) / 2;
    } else {
      sH = img.width / targetRatio;
      sY = (img.height - sH) / 2;
    }

    ctx.save();
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, radius);
    } else {
      ctx.rect(x, y, w, h);
    }
    ctx.clip();
    ctx.drawImage(img, sX, sY, sW, sH, x, y, w, h);
    ctx.restore();
  };

  // Render Korean-style 3-cut photobooth strip
  const renderFinalPhotoStrip = (images: string[]) => {
    const canvas = document.createElement('canvas');
    const stripWidth = 460;
    const photoWidth = 400;
    const photoHeight = 266; // True 3:2 photobooth ratio
    const startY = 72;
    const gap = 18;
    const stripHeight = startY + (photoHeight + gap) * 3 + 80;

    canvas.width = stripWidth;
    canvas.height = stripHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pastel pink background
    ctx.fillStyle = '#fff0f5';
    ctx.fillRect(0, 0, stripWidth, stripHeight);

    // Frame border
    ctx.strokeStyle = '#f9cad8';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, stripWidth - 20, stripHeight - 20);

    // Top Header
    ctx.fillStyle = '#dd6b8b';
    ctx.font = 'bold 22px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☁️ Ja’s Photobooth 🌸', stripWidth / 2, 46);

    let loadedCount = 0;
    images.forEach((imgSrc, idx) => {
      const img = new Image();
      img.src = imgSrc;
      img.onload = () => {
        const xPos = (stripWidth - photoWidth) / 2;
        const yPos = startY + idx * (photoHeight + gap);

        // White border
        ctx.fillStyle = '#ffffff';
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(xPos - 4, yPos - 4, photoWidth + 8, photoHeight + 8, 12);
          ctx.fill();
        } else {
          ctx.fillRect(xPos - 4, yPos - 4, photoWidth + 8, photoHeight + 8);
        }

        drawImageCover(ctx, img, xPos, yPos, photoWidth, photoHeight, 8);

        loadedCount += 1;
        if (loadedCount === images.length) {
          const today = new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          });

          ctx.fillStyle = '#87747d';
          ctx.font = '600 15px Quicksand, sans-serif';
          ctx.fillText(`♡ memory stamp • ${today} ♡`, stripWidth / 2, stripHeight - 48);

          ctx.fillStyle = '#dd6b8b';
          ctx.font = 'bold 13px Fredoka, sans-serif';
          ctx.fillText('૮ ˶ᵔ ᵕ ᵔ˶ ა keep smiling always', stripWidth / 2, stripHeight - 26);

          setFinalStripUrl(canvas.toDataURL('image/png'));
        }
      };
    });
  };

  // Download & auto-send to Discord
  const handleSaveAndAutoSend = async () => {
    if (!finalStripUrl || isSaving) return;
    setIsSaving(true);

    try {
      // 1. Download
      const link = document.createElement('a');
      link.href = finalStripUrl;
      link.download = `ja-photobooth-${Date.now()}.png`;
      link.click();

      // 2. Send to Discord
      const res = await fetch(finalStripUrl);
      const blob = await res.blob();

      const formData = new FormData();
      formData.append('file', blob, `photobooth-${Date.now()}.png`);
      formData.append(
        'content',
        '📸 **Ja just took a photobooth strip and saved a copy!** ૮ ˶ᵔ ᵕ ᵔ˶ ა'
      );

      await fetch('/api/send-voice', {
        method: 'POST',
        body: formData,
      });

      setIsSaved(true);
    } catch (err) {
      console.error(err);
      setIsSaved(true);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <section className="section-container photobooth-section">
      <div className="section-header">
        <span className="section-tag">mini photobooth</span>
        <h2 className="section-title">Pastel 3-Cut Booth 📸</h2>
        <p className="section-desc">Take 3 cute poses, review each one, and print your strip ☁️</p>
      </div>

      <div className="photobooth-card">
        {/* Flash Effect */}
        {isFlashing && <div className="camera-flash" aria-hidden="true" />}

        {/* 1. INITIAL: Open camera */}
        {!isCameraOpen && !finalStripUrl && (
          <div className="booth-placeholder">
            <div className="booth-icon-circle">
              <Camera size={40} className="booth-cam-icon" />
            </div>
            <h3 className="booth-start-title">Ready for your photo strip?</h3>
            <p className="booth-start-desc">
              Take each pose one by one. You get to review every picture before moving to the next!
            </p>
            <button className="open-booth-btn" onClick={startCamera}>
              <Sparkles size={18} />
              <span>Open Photobooth ♡</span>
            </button>
          </div>
        )}

        {/* 2. CAMERA / REVIEW ACTIVE */}
        {isCameraOpen && (
          <div className="booth-active-container">
            {/* Step Progress Tracker */}
            <div className="booth-progress-pills">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`step-pill ${
                    capturedShots.length >= step
                      ? 'completed'
                      : currentStep === step
                      ? 'current'
                      : ''
                  }`}
                >
                  <span>Pose {step}</span>
                  {capturedShots.length >= step && <Check size={12} />}
                </div>
              ))}
            </div>

            {/* SCREEN A: LIVE CAMERA (When not reviewing) */}
            {!pendingShot ? (
              <div className="live-viewfinder-wrapper">
                <video ref={videoRef} autoPlay playsInline muted className="live-video" />

                {countdown !== null && (
                  <div className="countdown-overlay">
                    <span className="countdown-number">{countdown}</span>
                    <span className="countdown-pose-tag">Pose {currentStep} of 3! ✨</span>
                  </div>
                )}

                <div className="viewfinder-controls">
                  {countdown === null ? (
                    <>
                      <button className="start-strip-btn" onClick={triggerSnapCountdown}>
                        <Camera size={18} />
                        <span>Snap Pose {currentStep} 📸</span>
                      </button>
                      <button className="cancel-booth-btn" onClick={stopCamera}>
                        Exit
                      </button>
                    </>
                  ) : (
                    <span className="getting-ready-text">Get ready... smile! 🌸</span>
                  )}
                </div>
              </div>
            ) : (
              /* SCREEN B: REVIEW SCREEN (Frozen shot with Retake/Keep buttons) */
              <div className="review-shot-container">
                <div className="review-photo-wrapper">
                  <img src={pendingShot} alt={`Pose ${currentStep} review`} className="review-img" />
                  <span className="review-badge">Review Pose {currentStep} 🎀</span>
                </div>

                <p className="review-prompt">Looking cute or want another try?</p>

                <div className="review-action-row">
                  <button className="retake-single-btn" onClick={handleRetakeShot}>
                    <RotateCcw size={16} />
                    <span>Retake Pose {currentStep}</span>
                  </button>

                  <button className="keep-single-btn" onClick={handleKeepShot}>
                    <span>{currentStep === 3 ? 'Finish Strip ✨' : 'Keep & Next Pose'}</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. FINISHED STRIP PREVIEW */}
        {finalStripUrl && (
          <div className="final-strip-container">
            <div className="strip-preview-wrapper">
              <img src={finalStripUrl} alt="Your photobooth strip" className="strip-image" />
            </div>

            <div className="strip-actions">
              <button
                className={`save-strip-btn ${isSaved ? 'saved' : ''}`}
                onClick={handleSaveAndAutoSend}
                disabled={isSaving}
              >
                {isSaved ? (
                  <>
                    <Check size={18} />
                    <span>Saved to your downloads! ♡</span>
                  </>
                ) : isSaving ? (
                  <span>Printing your strip... ☁️</span>
                ) : (
                  <>
                    <Download size={18} />
                    <span>Save Photo Strip ♡</span>
                  </>
                )}
              </button>

              <p className="auto-save-note">
                <Heart size={12} className="heart-note-icon" />
                <span>Saves to your device</span>
              </p>

              <button className="retake-strip-btn" onClick={startCamera}>
                <RotateCcw size={15} />
                <span>Take Another Strip</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};