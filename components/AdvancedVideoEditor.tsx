
import React from 'react';
import {
  TextOverlayConfig,
  FilterConfig,
  TransitionConfig,
  MusicFile,
  GeneratedVideoResult,
} from '../types';
import {
  TEXT_FONTS,
  TEXT_COLORS,
  TEXT_POSITIONS,
  FILTER_TYPES,
  TRANSITION_TYPES,
} from '../constants';
import MusicUpload from './MusicUpload';

interface AdvancedVideoEditorProps {
  textOverlayConfig: TextOverlayConfig;
  setTextOverlayConfig: (config: TextOverlayConfig) => void;
  filterConfig: FilterConfig;
  setFilterConfig: (config: FilterConfig) => void;
  transitionConfig: TransitionConfig;
  setTransitionConfig: (config: TransitionConfig) => void;
  uploadedMusicFile: MusicFile | null;
  onMusicFileChange: (file: MusicFile | null) => void;
  onMixMusic: () => void;
  editPrompt: string;
  setEditPrompt: (prompt: string) => void;
  onGenerateEdit: () => void;
  isLoading: boolean;
  apiKeySelected: boolean;
  generatedVideo: GeneratedVideoResult | null;
}

const AdvancedVideoEditor: React.FC<AdvancedVideoEditorProps> = ({
  textOverlayConfig,
  setTextOverlayConfig,
  filterConfig,
  setFilterConfig,
  transitionConfig,
  setTransitionConfig,
  uploadedMusicFile,
  onMusicFileChange,
  onMixMusic,
  editPrompt,
  setEditPrompt,
  onGenerateEdit,
  isLoading,
  apiKeySelected,
  generatedVideo,
}) => {
  return (
    <div className="mt-8 p-6 bg-gray-50 rounded-lg shadow-md border border-gray-200">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">Advanced Video Editing (AI-driven)</h3>
      <p className="text-gray-600 mb-4">
        These controls help refine your video's style. The AI will interpret your selections to generate a new or extended video.
        Note: These are AI-driven creative suggestions, not real-time, frame-accurate editing.
      </p>

      {/* Text Overlay */}
      <div className="mb-6 p-4 border border-blue-200 rounded-md bg-blue-50">
        <h4 className="text-xl font-semibold text-blue-800 mb-3">Text Overlay</h4>
        <div className="space-y-3">
          <div>
            <label htmlFor="text-content" className="block text-sm font-medium text-gray-700">
              Text Content
            </label>
            <input
              id="text-content"
              type="text"
              value={textOverlayConfig.text}
              onChange={(e) => setTextOverlayConfig({ ...textOverlayConfig, text: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              placeholder="e.g., 'Handmade with Love'"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="text-font" className="block text-sm font-medium text-gray-700">
                Font
              </label>
              <select
                id="text-font"
                value={textOverlayConfig.font}
                onChange={(e) => setTextOverlayConfig({ ...textOverlayConfig, font: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              >
                {TEXT_FONTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="text-color" className="block text-sm font-medium text-gray-700">
                Color
              </label>
              <select
                id="text-color"
                value={textOverlayConfig.color}
                onChange={(e) => setTextOverlayConfig({ ...textOverlayConfig, color: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              >
                {TEXT_COLORS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="text-position" className="block text-sm font-medium text-gray-700">
                Position
              </label>
              <select
                id="text-position"
                value={textOverlayConfig.position}
                onChange={(e) => setTextOverlayConfig({ ...textOverlayConfig, position: e.target.value as TextOverlayConfig['position'] })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              >
                {TEXT_POSITIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 p-4 border border-green-200 rounded-md bg-green-50">
        <h4 className="text-xl font-semibold text-green-800 mb-3">Video Filters</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="filter-type" className="block text-sm font-medium text-gray-700">
              Filter Type
            </label>
            <select
              id="filter-type"
              value={filterConfig.type}
              onChange={(e) => setFilterConfig({ ...filterConfig, type: e.target.value as FilterConfig['type'] })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2"
            >
              {FILTER_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-intensity" className="block text-sm font-medium text-gray-700">
              Intensity ({filterConfig.intensity}%)
            </label>
            <input
              id="filter-intensity"
              type="range"
              min="0"
              max="100"
              value={filterConfig.intensity}
              onChange={(e) => setFilterConfig({ ...filterConfig, intensity: Number(e.target.value) })}
              className="mt-1 block w-full h-8 appearance-none bg-green-200 rounded-lg outline-none slider-thumb-green"
              disabled={filterConfig.type === 'none'}
            />
          </div>
        </div>
      </div>

      {/* Transitions */}
      <div className="mb-6 p-4 border border-yellow-200 rounded-md bg-yellow-50">
        <h4 className="text-xl font-semibold text-yellow-800 mb-3">Transitions</h4>
        <p className="text-gray-600 text-sm mb-3">
          (Applies to the start or between sections of generated content.)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="transition-type" className="block text-sm font-medium text-gray-700">
              Transition Type
            </label>
            <select
              id="transition-type"
              value={transitionConfig.type}
              onChange={(e) => setTransitionConfig({ ...transitionConfig, type: e.target.value as TransitionConfig['type'] })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-yellow-500 focus:ring-yellow-500 sm:text-sm p-2"
            >
              {TRANSITION_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="transition-duration" className="block text-sm font-medium text-gray-700">
              Duration (seconds)
            </label>
            <input
              id="transition-duration"
              type="number"
              min="0.5"
              step="0.1"
              value={transitionConfig.duration}
              onChange={(e) => setTransitionConfig({ ...transitionConfig, duration: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-yellow-500 focus:ring-yellow-500 sm:text-sm p-2"
              disabled={transitionConfig.type === 'none'}
            />
          </div>
        </div>
      </div>

      {/* Background Music */}
      <div className="mb-6 p-4 border border-purple-200 rounded-md bg-purple-50">
        <h4 className="text-xl font-semibold text-purple-800 mb-3">Background Music</h4>
        <MusicUpload onFileChange={onMusicFileChange} currentFile={uploadedMusicFile} />
        <button
          onClick={onMixMusic}
          disabled={!uploadedMusicFile || isLoading}
          className={`mt-4 w-full py-3 px-6 rounded-md font-bold text-lg shadow-lg transition duration-300
            ${!uploadedMusicFile || isLoading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-purple-600 hover:bg-purple-700 text-white'
            }`}
        >
          Mix Music with Video (Placeholder)
        </button>
        <p className="text-gray-600 text-sm mt-2">
          Note: Actual audio mixing requires dedicated client-side libraries or a backend service.
          This button is a placeholder for future functionality.
        </p>
      </div>

      <div className="mt-8">
        <h4 className="text-xl font-semibold text-gray-800 mb-3">Additional Prompt for AI</h4>
        <textarea
          value={editPrompt}
          onChange={(e) => setEditPrompt(e.target.value)}
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm p-3"
          placeholder="e.g., 'Add a sunset glow to the background and show the mug steaming with hot coffee.' or 'Extend the video for 7 seconds with a customer picking up the mug.'"
        ></textarea>
        <button
          onClick={onGenerateEdit}
          disabled={isLoading || !generatedVideo || !apiKeySelected}
          className={`mt-4 w-full py-3 px-6 rounded-md font-bold text-lg shadow-lg transition duration-300
            ${isLoading || !generatedVideo || !apiKeySelected
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
        >
          {isLoading ? 'Generating Edited Video...' : 'Apply Advanced Edits (Re-generate Video)'}
        </button>
      </div>
    </div>
  );
};

export default AdvancedVideoEditor;
