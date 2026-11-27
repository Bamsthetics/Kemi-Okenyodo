import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Maximize2,
  Pause,
  Play,
  Quote,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BOOK_ASSETS } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';

interface VideoTrailerSectionProps {
  onOpenPreOrder: (format?: BookFormat) => void;
  onOpenExcerpt: () => void;
}

export const VideoTrailerSection: React.FC<VideoTrailerSectionProps> = ({
  onOpenPreOrder,
  onOpenExcerpt,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((e) => {
          console.error('Play prevented:', e);
        });
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    const dur = videoRef.current.duration || 1;
    setCurrentTime(current);
    setProgress((current / dur) * 100);
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setIsMuted(videoRef.current.muted);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const seekTo = (parseFloat(e.target.value) / 100) * (videoRef.current.duration || 1);
    videoRef.current.currentTime = seekTo;
    setProgress(parseFloat(e.target.value));
  };

  const handleReplay = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.play();
    setIsPlaying(true);
  };

  const handleFullscreen = () => {
    if (!videoRef.current) return;
    if (videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  return (
    <section
      id="trailer"
      className="py-16 md:py-24 bg-forest text-paper overflow-hidden relative border-b border-ochre/30"
    >
      {/* Subtle warm ambient illumination */}
      <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-ochre/12 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Vertical 4:5 Book Video Player (5 cols) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <div className="w-full max-w-[400px] bg-[#11261C] rounded-xl border border-ochre/35 shadow-2xl overflow-hidden">
              <div className="relative aspect-[4/5] bg-black flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  src={BOOK_ASSETS.videoTrailer.url}
                  playsInline
                  preload="metadata"
                  poster={BOOK_ASSETS.mockups[0].url}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onEnded={() => setIsPlaying(false)}
                  onClick={togglePlay}
                  className="w-full h-full object-cover cursor-pointer"
                />

                {!isPlaying && (
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="absolute inset-0 m-auto w-20 h-20 rounded-full bg-terracotta/95 hover:bg-terracotta-hover text-white flex items-center justify-center shadow-2xl backdrop-blur-xs transition-[transform,background-color,box-shadow] duration-200 hover:scale-105 hover:shadow-[0_12px_28px_-4px_rgba(164,86,48,0.55)] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ochre"
                    aria-label="Play book video"
                  >
                    <Play className="w-8 h-8 fill-current ml-1" />
                  </button>
                )}

                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/90 via-black/45 to-transparent pointer-events-none" />

                {/* Bottom Floating Control Bar */}
                <div className="absolute bottom-3 left-3 right-3 bg-forest/90 backdrop-blur-md rounded-lg p-3 border border-ochre/30 flex flex-col gap-2 shadow-lg">
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={progress}
                      onChange={handleSeek}
                      aria-label="Video scrubber"
                      className="w-full h-1.5 bg-paper/20 accent-[#C58B64] rounded-lg cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-paper/85">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={togglePlay}
                        className="p-1 hover:text-ochre transition-colors cursor-pointer"
                        title={isPlaying ? 'Pause' : 'Play'}
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleReplay}
                        className="p-1 hover:text-ochre transition-colors cursor-pointer"
                        title="Replay from start"
                        aria-label="Replay from start"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={toggleMute}
                        className="p-1 hover:text-ochre transition-colors cursor-pointer"
                        title={isMuted ? 'Unmute' : 'Mute'}
                        aria-label={isMuted ? 'Unmute' : 'Mute'}
                      >
                        {isMuted ? (
                          <VolumeX className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>

                      <span className="font-sans text-[11px] text-paper/75 tabular-nums">
                        {formatTime(currentTime)} / {formatTime(duration || 45)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleFullscreen}
                      className="p-1 hover:text-ochre transition-colors cursor-pointer"
                      title="Enter Fullscreen"
                      aria-label="Enter Fullscreen"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Edition Architecture & Craft Copy + Actions (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="text-xs font-sans font-semibold text-ochre uppercase tracking-[0.14em]">
              Edition Architecture &amp; Craft
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-paper leading-[1.1] text-balance">
              Crafted for Hands, Minds, and Fieldwork
            </h2>

            <p className="text-paper/85 text-base sm:text-lg leading-relaxed font-sans max-w-xl">
              Designed from cover to binding for practitioners who annotate, dog-ear, and carry frameworks into frontline meetings.
            </p>

            {/* Verbatim Quote Moved from About the Author — Chapter 16 (p. 142) */}
            <blockquote className="py-5 px-6 bg-[#142D21] rounded-lg border border-ochre/35 max-w-xl space-y-2.5">
              <div className="flex items-center gap-2 text-ochre text-xs font-sans font-semibold uppercase tracking-[0.08em]">
                <Quote className="w-4 h-4 text-ochre shrink-0" />
                <span>From Chapter 16 (p. 142)</span>
              </div>
              <p className="font-serif italic text-lg sm:text-xl text-paper/95 leading-relaxed">
                “Our security and justice challenges will not be solved by stronger security institutions alone. They will be solved by stronger, more accountable relationships between institutions and the people those institutions exist to serve.”
              </p>
            </blockquote>

            {/* Action Buttons Directly Under the Text */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Button
                tone="terracotta"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => onOpenPreOrder('digital')}
              >
                Order Book
              </Button>

              <button
                type="button"
                onClick={onOpenExcerpt}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[50px] text-sm sm:text-base font-sans font-semibold text-paper bg-forest-hover/70 hover:bg-forest-hover border border-ochre/50 hover:border-ochre rounded-md transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-ochre shrink-0" />
                <span>Read Sample</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
