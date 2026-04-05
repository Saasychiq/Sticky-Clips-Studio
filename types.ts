

import { Video } from '@google/genai';

/**
 * Represents a file along with its base64 encoded string.
 */
export interface FileWithBase64 {
  file: File;
  base64: string;
}

export interface VideoGenerationConfig {
  aspectRatio: '16:9' | '9:16';
  resolution: '720p' | '1080p';
}

export interface GeneratedVideoResult {
  url: string;
  videoData: Video | null;
}

export interface TextOverlayConfig {
  text: string;
  font: string; // e.g., 'sans-serif', 'serif', 'monospace'
  color: string; // e.g., '#FFFFFF', 'red'
  position: 'top-left' | 'top-center' | 'top-right' | 'center' | 'bottom-left' | 'bottom-center' | 'bottom-right' | 'none';
}

export interface FilterConfig {
  type: 'none' | 'vintage' | 'monochrome' | 'vibrant' | 'soft-focus';
  intensity: number; // 0-100
}

export interface TransitionConfig {
  type: 'none' | 'fade' | 'cross-dissolve' | 'slide-left' | 'slide-right';
  duration: number; // in seconds
}

export interface MusicFile {
  file: File;
  base64: string; // Only for displaying file info, not for direct mixing via AI
}

export interface AppState {
  apiKeySelected: boolean;
  productImages: FileWithBase64[];
  videoPrompt: string;
  ttsPrompt: string;
  selectedAspectRatio: '16:9' | '9:16';
  selectedResolution: '720p' | '1080p';
  generatedVideo: GeneratedVideoResult | null;
  generatedAudioUrl: string | null;
  isLoadingVideo: boolean;
  isLoadingAudio: boolean;
  loadingMessage: string;
  error: string | null;
  editPrompt: string;
  // New states for advanced editing
  showAdvancedEditControls: boolean;
  textOverlayConfig: TextOverlayConfig;
  filterConfig: FilterConfig;
  transitionConfig: TransitionConfig;
  uploadedMusicFile: MusicFile | null;
  // New state for trimming
  showTrimmer: boolean;
}