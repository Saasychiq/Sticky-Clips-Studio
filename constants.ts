
import { TextOverlayConfig, FilterConfig, TransitionConfig } from './types'; // Import types for explicit typing

export const VEO_MODEL_FAST = 'veo-3.1-fast-generate-preview';
export const VEO_MODEL_STANDARD = 'veo-3.1-generate-preview'; // For potential future multiple reference images / video extension.
export const TTS_MODEL = 'gemini-2.5-flash-preview-tts';

export const ASPECT_RATIOS = ['16:9', '9:16'] as const;
export const RESOLUTIONS = ['720p', '1080p'] as const;

export const DEFAULT_ASPECT_RATIO = '16:9';
export const DEFAULT_RESOLUTION = '720p';

// Advanced Editing Constants
// Fix: Explicitly type default configs to match the interfaces in types.ts
export const DEFAULT_TEXT_OVERLAY_CONFIG: TextOverlayConfig = {
  text: '',
  font: 'sans-serif',
  color: '#FFFFFF',
  position: 'none',
};

export const TEXT_FONTS = [
  { value: 'sans-serif', label: 'Sans-serif' },
  { value: 'serif', label: 'Serif' },
  { value: 'monospace', label: 'Monospace' },
  { value: 'cursive', label: 'Cursive' },
  { value: 'fantasy', label: 'Fantasy' },
];

export const TEXT_COLORS = [
  { value: '#FFFFFF', label: 'White' },
  { value: '#000000', label: 'Black' },
  { value: '#FF0000', label: 'Red' },
  { value: '#0000FF', label: 'Blue' },
  { value: '#008000', label: 'Green' },
  { value: '#FFFF00', label: 'Yellow' },
];

export const TEXT_POSITIONS = [
  { value: 'none', label: 'None' },
  { value: 'top-left', label: 'Top Left' },
  { value: 'top-center', label: 'Top Center' },
  { value: 'top-right', label: 'Top Right' },
  { value: 'center', label: 'Center' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'bottom-center', label: 'Bottom Center' },
  { value: 'bottom-right', label: 'Bottom Right' },
];

// Fix: Explicitly type default configs to match the interfaces in types.ts
export const DEFAULT_FILTER_CONFIG: FilterConfig = {
  type: 'none',
  intensity: 50, // Default mid-range intensity
};

export const FILTER_TYPES = [
  { value: 'none', label: 'None' },
  { value: 'vintage', label: 'Vintage' },
  { value: 'monochrome', label: 'Monochrome' },
  { value: 'vibrant', label: 'Vibrant' },
  { value: 'soft-focus', label: 'Soft Focus' },
];

// Fix: Explicitly type default configs to match the interfaces in types.ts
export const DEFAULT_TRANSITION_CONFIG: TransitionConfig = {
  type: 'none',
  duration: 1, // Default 1 second
};

export const TRANSITION_TYPES = [
  { value: 'none', label: 'None' },
  { value: 'fade', label: 'Fade' },
  { value: 'cross-dissolve', label: 'Cross-Dissolve' },
  { value: 'slide-left', label: 'Slide Left' },
  { value: 'slide-right', label: 'Slide Right' },
];