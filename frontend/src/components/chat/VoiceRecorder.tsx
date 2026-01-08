import React, { useState } from 'react';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import { voiceApi } from '../../api/client';
import type { TranscriptionResponse } from '../../types';

interface VoiceRecorderProps {
  onTranscription: (text: string) => void;
  disabled?: boolean;
}

export function VoiceRecorder({ onTranscription, disabled = false }: VoiceRecorderProps) {
  const { state, startRecording, stopRecording, cancelRecording } = useVoiceRecorder();
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState<string | null>(null);

  // Format duration as MM:SS
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle start recording
  const handleStart = async () => {
    setTranscriptionError(null);
    await startRecording();
  };

  // Handle stop recording and transcribe
  const handleStop = async () => {
    const audioBlob = await stopRecording();

    if (!audioBlob) {
      return;
    }

    try {
      setIsTranscribing(true);
      setTranscriptionError(null);

      // Create FormData and upload
      const formData = new FormData();
      formData.append('audio_file', audioBlob, 'recording.webm');

      const result: TranscriptionResponse = await voiceApi.transcribe(formData);

      // Pass transcribed text to parent
      onTranscription(result.text);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Transcription failed';
      setTranscriptionError(errorMessage);
      console.error('Transcription error:', error);
    } finally {
      setIsTranscribing(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    cancelRecording();
    setTranscriptionError(null);
  };

  // Show error if not supported
  if (!state.isSupported) {
    return (
      <div className="text-red-600 text-sm">
        Voice recording not supported in your browser
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {!state.isRecording && !isTranscribing ? (
        // Mic button - start recording
        <button
          onClick={handleStart}
          disabled={disabled}
          className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          title="Record voice message"
          aria-label="Start voice recording"
        >
          <svg
            className="w-5 h-5 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
            />
          </svg>
        </button>
      ) : state.isRecording ? (
        // Recording UI - show duration and stop button
        <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded-lg border border-red-200">
          {/* Pulse indicator */}
          <div className="relative flex items-center justify-center">
            <div className="absolute w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
            <div className="w-3 h-3 bg-red-600 rounded-full"></div>
          </div>

          {/* Duration */}
          <span className="text-sm font-mono text-gray-700 min-w-[3rem]">
            {formatDuration(state.duration)}
          </span>

          {/* Stop button */}
          <button
            onClick={handleStop}
            className="p-1.5 rounded bg-red-600 hover:bg-red-700 text-white transition-colors"
            title="Stop recording"
            aria-label="Stop recording"
          >
            <svg
              className="w-4 h-4"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <rect x="6" y="6" width="12" height="12" />
            </svg>
          </button>

          {/* Cancel button */}
          <button
            onClick={handleCancel}
            className="p-1.5 rounded hover:bg-gray-200 text-gray-600 transition-colors"
            title="Cancel recording"
            aria-label="Cancel recording"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      ) : (
        // Transcribing state
        <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg border border-blue-200">
          <svg
            className="animate-spin h-4 w-4 text-blue-600"
            fill="none"
            viewBox="0 0 24 24"
          >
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
          <span className="text-sm text-gray-700">Transcribing audio...</span>
        </div>
      )}

      {/* Show errors */}
      {(state.error || transcriptionError) && (
        <div className="text-red-600 text-sm">
          {state.error || transcriptionError}
        </div>
      )}
    </div>
  );
}
