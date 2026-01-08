import React, { useState, useRef, useEffect } from 'react';
import { voiceApi } from '../../api/client';
import type { TTSRequest } from '../../types';

interface AudioPlayerProps {
  text: string;
  voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  speed?: number;
  cachedAudioUrl?: string;
  onAudioGenerated?: (audioUrl: string) => void;
}

export function AudioPlayer({
  text,
  voice = 'alloy',
  speed = 1.0,
  cachedAudioUrl,
  onAudioGenerated,
}: AudioPlayerProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(cachedAudioUrl || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Update audio URL when cached URL changes
  useEffect(() => {
    if (cachedAudioUrl) {
      setAudioUrl(cachedAudioUrl);
    }
  }, [cachedAudioUrl]);

  // Generate TTS audio
  const generateAudio = async () => {
    if (audioUrl) {
      // Already have audio, just play it
      playAudio();
      return;
    }

    try {
      setIsGenerating(true);
      setError(null);

      const request: TTSRequest = {
        text,
        voice,
        speed,
      };

      const response = await voiceApi.textToSpeech(request);
      setAudioUrl(response.audio_url);

      // Notify parent component for caching
      if (onAudioGenerated) {
        onAudioGenerated(response.audio_url);
      }

      // Auto-play after generation
      setTimeout(() => {
        playAudio();
      }, 100);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'TTS generation failed';
      setError(errorMessage);
      console.error('TTS error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Play audio
  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // Pause audio
  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  // Handle audio end
  const handleEnded = () => {
    setIsPlaying(false);
  };

  return (
    <div className="flex items-center gap-2">
      {/* Hidden audio element */}
      {audioUrl && (
        <audio ref={audioRef} src={audioUrl} onEnded={handleEnded} className="hidden" />
      )}

      {isGenerating ? (
        // Generating state
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <span>Generating audio...</span>
        </div>
      ) : (
        // Play/Pause button
        <button
          onClick={isPlaying ? pauseAudio : audioUrl ? playAudio : generateAudio}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm transition-colors"
          aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
        >
          {isPlaying ? (
            <>
              {/* Pause icon */}
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
              <span>Pause</span>
            </>
          ) : (
            <>
              {/* Play icon */}
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
              <span>Listen</span>
            </>
          )}
        </button>
      )}

      {/* Error message */}
      {error && <div className="text-red-600 text-xs">{error}</div>}
    </div>
  );
}
