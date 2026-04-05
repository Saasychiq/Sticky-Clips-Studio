import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Video } from '@google/genai';
import FileUpload from './components/FileUpload';
import VideoPlayer from './components/VideoPlayer';
import LoadingSpinner from './components/LoadingSpinner';
import AdvancedVideoEditor from './components/AdvancedVideoEditor'; // New import
import {
  checkAndSelectApiKey,
  generateVideo,
  generateSpeech,
  playAudio,
  mixAudioWithVideo, // New import
} from './services/geminiService';
import {
  AppState,
  GeneratedVideoResult,
  VideoGenerationConfig,
  FileWithBase64,
  TextOverlayConfig,
  FilterConfig,
  TransitionConfig,
  MusicFile,
} from './types';
import {
  ASPECT_RATIOS,
  RESOLUTIONS,
  DEFAULT_ASPECT_RATIO,
  DEFAULT_RESOLUTION,
  DEFAULT_TEXT_OVERLAY_CONFIG,
  DEFAULT_FILTER_CONFIG,
  DEFAULT_TRANSITION_CONFIG,
} from './constants';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    apiKeySelected: false,
    productImages: [],
    videoPrompt: '',
    ttsPrompt: '',
    selectedAspectRatio: DEFAULT_ASPECT_RATIO,
    selectedResolution: DEFAULT_RESOLUTION,
    generatedVideo: null,
    generatedAudioUrl: null,
    isLoadingVideo: false,
    isLoadingAudio: false,
    loadingMessage: '',
    error: null,
    editPrompt: '',
    // New advanced editing states
    showAdvancedEditControls: false,
    textOverlayConfig: DEFAULT_TEXT_OVERLAY_CONFIG,
    filterConfig: DEFAULT_FILTER_CONFIG,
    transitionConfig: DEFAULT_TRANSITION_CONFIG,
    uploadedMusicFile: null,
    // New state for trimming
    showTrimmer: false,
  });

  const generatedVideoRef = useRef<GeneratedVideoResult | null>(null);

  useEffect(() => {
    const verifyApiKey = async () => {
      // Initially, try to select key. This will set apiKeySelected to true if successful,
      // or open the dialog. The user would need to click "Generate" again if the dialog opened.
      const hasKey = await checkAndSelectApiKey();
      setState(prevState => ({ ...prevState, apiKeySelected: hasKey }));
    };
    verifyApiKey();
  }, []);

  const handleApiKeySelection = useCallback(async () => {
    const hasKey = await checkAndSelectApiKey();
    setState(prevState => ({ ...prevState, apiKeySelected: hasKey }));
    // If the dialog was just opened and closed, process.env.API_KEY should be refreshed.
    // It's crucial that any subsequent API call uses a new GoogleGenAI instance.
  }, []);

  const handleFileChange = useCallback((files: FileWithBase64[]) => {
    setState(prevState => ({ ...prevState, productImages: files }));
  }, []);

  const handleMusicFileChange = useCallback((file: MusicFile | null) => {
    setState(prevState => ({ ...prevState, uploadedMusicFile: file }));
  }, []);

  const handleMixMusic = useCallback(async () => {
    if (state.uploadedMusicFile && state.generatedVideo) {
      setState(prevState => ({ ...prevState, isLoadingVideo: true, loadingMessage: 'Mixing music with video...' }));
      try {
        await mixAudioWithVideo(state.generatedVideo.url, state.uploadedMusicFile.file);
        // In a real implementation, you'd get a new video URL here
        setState(prevState => ({ ...prevState, isLoadingVideo: false, loadingMessage: '' }));
      } catch (err: any) {
        console.error('Error mixing music:', err);
        setState(prevState => ({ ...prevState, error: 'Failed to mix music.', isLoadingVideo: false, loadingMessage: '' }));
      }
    } else if (!state.generatedVideo) {
      alert('Please generate a video first before attempting to mix music.');
    } else {
      alert('Please upload a music file first.');
    }
  }, [state.uploadedMusicFile, state.generatedVideo]);

  const handleApplyTrim = useCallback((startTime: number, endTime: number) => {
    console.warn(`Attempting to trim video from ${startTime.toFixed(2)}s to ${endTime.toFixed(2)}s.`);
    alert(
      `Video trimming from ${startTime.toFixed(2)}s to ${endTime.toFixed(2)}s initiated.\n` +
      'Note: Actual trimming and saving a new video requires dedicated client-side libraries ' +
      '(like FFmpeg.wasm) or a backend service, and is not directly handled by the Gemini API. ' +
      'This is a placeholder for future functionality.'
    );
    // Here you would typically call a service to perform the actual trimming
    // and then update the generatedVideo state with the new trimmed video URL.
    // For now, it's just an alert.
    setState(prevState => ({ ...prevState, showTrimmer: false })); // Close trimmer after "applying"
  }, []);


  const handleGenerateClick = useCallback(async (isEdit: boolean = false) => {
    // Clear any previous error messages when starting a new generation attempt
    setState(prevState => ({ ...prevState, error: null }));

    // --- API Key Validation ---
    if (!state.apiKeySelected) {
      setState(prevState => ({
        ...prevState,
        error: 'Please select an API key to proceed. Click "Select API Key" above.',
        loadingMessage: '',
        isLoadingVideo: false,
        isLoadingAudio: false,
      }));
      await handleApiKeySelection(); // Trigger selection dialog
      return; // Stop further execution, user needs to re-attempt after selecting key
    }
    // Crucial: Check if process.env.API_KEY is actually available in the environment.
    // AISTUDIO might have set apiKeySelected to true, but the env var might not be propagated instantly.
    if (!process.env.API_KEY) {
      setState(prevState => ({
        ...prevState,
        error: 'API Key is not loaded. Please re-select your API key using the button above and try again.',
        loadingMessage: '',
        isLoadingVideo: false,
        isLoadingAudio: false,
      }));
      await handleApiKeySelection(); // Trigger selection dialog again
      return;
    }

    // --- Diagnostic Log for API Key ---
    console.log('Attempting API call. API Key status (last 4 chars):', 
      process.env.API_KEY ? '****' + process.env.API_KEY.substring(process.env.API_KEY.length - 4) : 'undefined/null'
    );


    // --- Input Validation ---
    // Validation for initial generation (not editing)
    if (!isEdit && !state.videoPrompt && (!state.productImages.length || state.productImages.every(img => !img.base64))) {
        setState(prevState => ({
            ...prevState,
            error: 'Please provide a video description or upload at least one product image.',
            loadingMessage: '',
            isLoadingVideo: false,
            isLoadingAudio: false,
        }));
        return;
    }

    // Validation for editing without a generated video
    if (isEdit && !generatedVideoRef.current?.videoData) {
        setState(prevState => ({
            ...prevState,
            error: 'No previous video to edit. Generate a video first.',
            loadingMessage: '',
            isLoadingVideo: false,
            isLoadingAudio: false,
        }));
        return;
    }

    // If all validation passes, set loading state and proceed
    setState(prevState => ({
      ...prevState,
      isLoadingVideo: true,
      isLoadingAudio: state.ttsPrompt.length > 0,
      loadingMessage: 'Starting video generation...',
      error: null, // Clear any previous error before starting
      showTrimmer: false, // Hide trimmer on new generation
    }));

    try {
      let audioBase64: string | null = null;
      if (state.ttsPrompt.length > 0) {
        setState(prevState => ({ ...prevState, loadingMessage: 'Generating voiceover...' }));
        audioBase64 = await generateSpeech(state.ttsPrompt);
        setState(prevState => ({ ...prevState, generatedAudioUrl: `data:audio/wav;base64,${audioBase64}` }));
      }
      setState(prevState => ({ ...prevState, isLoadingAudio: false }));

      const videoConfig: VideoGenerationConfig = {
        aspectRatio: state.selectedAspectRatio,
        resolution: state.selectedResolution,
      };

      let base64Image = state.productImages.length > 0 ? state.productImages[0].base64 : null;
      let prevVideo: Video | null = null;
      let currentPrompt = state.videoPrompt;

      if (isEdit) {
        // We already validated `generatedVideoRef.current?.videoData` above, so it's safe to access
        prevVideo = generatedVideoRef.current!.videoData;
        currentPrompt = state.editPrompt || state.videoPrompt; // Use editPrompt if provided
      }


      const videoResult = await generateVideo(
        currentPrompt,
        base64Image,
        prevVideo,
        videoConfig,
        state.textOverlayConfig, // Pass advanced configs
        state.filterConfig,      // Pass advanced configs
        state.transitionConfig,  // Pass advanced configs
        (message: string) => setState(prevState => ({ ...prevState, loadingMessage: message }))
      );
      generatedVideoRef.current = videoResult; // Update ref

      setState(prevState => ({
        ...prevState,
        generatedVideo: videoResult,
        isLoadingVideo: false,
        loadingMessage: '',
        showAdvancedEditControls: false, // Hide controls after generation
      }));
    } catch (err: any) {
      console.error('Generation Error:', err);
      let errorMessage = 'An unexpected error occurred during generation.';
      if (err.message.includes('Requested entity was not found.') || err.message.includes('API key not valid')) {
        errorMessage = 'API Key issue detected: The model or resource could not be found. Please ensure:\n' +
                       '1. Your API key is correctly selected and valid.\n' +
                       '2. Billing is enabled for your Google Cloud Project.\n' +
                       '3. The "Generative Language API" and "Veo API" (for video generation) are enabled in your Google Cloud Project.\n' +
                       'Click "Select API Key" above to re-select if necessary.';
        await handleApiKeySelection(); // Prompt for re-selection
      } else if (err instanceof Error) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      }
      setState(prevState => ({
        ...prevState,
        error: errorMessage,
        isLoadingVideo: false,
        isLoadingAudio: false,
        loadingMessage: '',
      }));
    }
  }, [
    state.apiKeySelected,
    state.productImages,
    state.videoPrompt,
    state.ttsPrompt,
    state.selectedAspectRatio,
    state.selectedResolution,
    state.editPrompt,
    state.textOverlayConfig,
    state.filterConfig,
    state.transitionConfig,
    handleApiKeySelection,
  ]);

  const handlePlayAudio = useCallback(async () => {
    if (state.generatedAudioUrl) {
      setState(prevState => ({ ...prevState, loadingMessage: 'Playing audio...' }));
      try {
        const base64Only = state.generatedAudioUrl.split(',')[1];
        await playAudio(base64Only);
        setState(prevState => ({ ...prevState, loadingMessage: '' }));
      } catch (err: any) {
        console.error('Error playing audio:', err);
        setState(prevState => ({ ...prevState, error: 'Failed to play audio.', loadingMessage: '' }));
      }
    }
  }, [state.generatedAudioUrl]);

  return (
    <div className="flex flex-col space-y-6">
      <h1 className="text-4xl font-extrabold text-center text-blue-800 mb-8 drop-shadow-md">
        Etsy AI Video & Voiceover Generator
      </h1>

      {!state.apiKeySelected && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4" role="alert">
          <p className="font-bold">API Key Required</p>
          <p>Please select your Gemini API key to proceed with video generation. <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800">Billing information here.</a></p>
          <button
            onClick={handleApiKeySelection}
            className="mt-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-md shadow-md transition duration-300"
          >
            Select API Key
          </button>
        </div>
      )}

      {state.error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 font-bold" role="alert">
          <p className="font-bold">Error:</p>
          <p>{state.error}</p>
        </div>
      )}

      {/* Input Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col space-y-4">
          <FileUpload
            onFilesChange={handleFileChange}
            currentFiles={state.productImages}
          />

          <div>
            <label htmlFor="video-prompt" className="block text-sm font-medium text-gray-700 mb-2">
              Video Description / Style (e.g., "A cozy, stop-motion style video showcasing a handmade mug in a rustic kitchen.")
            </label>
            <textarea
              id="video-prompt"
              value={state.videoPrompt}
              onChange={(e) => setState(prevState => ({ ...prevState, videoPrompt: e.target.value }))}
              rows={4}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
              placeholder="Describe your product, desired video style, and what you want to highlight for your Etsy listing."
            ></textarea>
          </div>

          <div>
            <label htmlFor="tts-prompt" className="block text-sm font-medium text-gray-700 mb-2">
              Optional Voiceover Text (e.g., "Discover the charm of handmade ceramics.")
            </label>
            <textarea
              id="tts-prompt"
              value={state.ttsPrompt}
              onChange={(e) => setState(prevState => ({ ...prevState, ttsPrompt: e.target.value }))}
              rows={3}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3"
              placeholder="Enter text for an optional voiceover for your video."
            ></textarea>
            {state.generatedAudioUrl && (
              <button
                onClick={handlePlayAudio}
                className="mt-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-md text-sm shadow-sm transition duration-300"
                disabled={state.isLoadingAudio}
              >
                {state.isLoadingAudio ? 'Generating...' : 'Play Voiceover'}
              </button>
            )}
          </div>
        </div>

        {/* Video Configuration */}
        <div className="flex flex-col space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <h3 className="text-lg font-semibold text-blue-800 mb-3">Video Settings</h3>
            <div>
              <label htmlFor="aspect-ratio" className="block text-sm font-medium text-gray-700 mb-1">
                Aspect Ratio
              </label>
              <select
                id="aspect-ratio"
                value={state.selectedAspectRatio}
                onChange={(e) => setState(prevState => ({ ...prevState, selectedAspectRatio: e.target.value as '16:9' | '9:16' }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              >
                {ASPECT_RATIOS.map(ratio => (
                  <option key={ratio} value={ratio}>{ratio} ({ratio === '16:9' ? 'Landscape' : 'Portrait'})</option>
                ))}
              </select>
            </div>
            <div className="mt-4">
              <label htmlFor="resolution" className="block text-sm font-medium text-gray-700 mb-1">
                Resolution
              </label>
              <select
                id="resolution"
                value={state.selectedResolution}
                onChange={(e) => setState(prevState => ({ ...prevState, selectedResolution: e.target.value as '720p' | '1080p' }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
              >
                {RESOLUTIONS.map(res => (
                  <option key={res} value={res}>{res}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={() => handleGenerateClick(false)}
            disabled={state.isLoadingVideo || state.isLoadingAudio || !state.apiKeySelected}
            className={`w-full py-3 px-6 rounded-md font-bold text-lg shadow-lg transition duration-300
              ${state.isLoadingVideo || state.isLoadingAudio || !state.apiKeySelected
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
          >
            {state.isLoadingVideo || state.isLoadingAudio ? 'Generating...' : 'Generate Etsy Listing Video'}
          </button>
        </div>
      </div>


      {/* Loading & Output Section */}
      {(state.isLoadingVideo || state.isLoadingAudio) && (
        <LoadingSpinner message={state.loadingMessage} />
      )}

      {state.generatedVideo && (
        <div className="mt-8">
          <h2 className="text-3xl font-bold text-blue-700 mb-4 text-center">Your Generated Video</h2>
          <VideoPlayer
            videoUrl={state.generatedVideo.url}
            onEditRequest={() => setState(prevState => ({
              ...prevState,
              showAdvancedEditControls: !prevState.showAdvancedEditControls,
              editPrompt: '', // Clear edit prompt when toggling advanced controls
              showTrimmer: false, // Close trimmer when opening editor
            }))}
            onApplyTrim={handleApplyTrim}
            isTrimming={false} // Placeholder for actual trimming status
          />

          {/* Advanced Edit Section */}
          {state.showAdvancedEditControls && (
            <AdvancedVideoEditor
              textOverlayConfig={state.textOverlayConfig}
              setTextOverlayConfig={config => setState(prevState => ({ ...prevState, textOverlayConfig: config }))}
              filterConfig={state.filterConfig}
              setFilterConfig={config => setState(prevState => ({ ...prevState, filterConfig: config }))}
              transitionConfig={state.transitionConfig}
              setTransitionConfig={config => setState(prevState => ({ ...prevState, transitionConfig: config }))}
              uploadedMusicFile={state.uploadedMusicFile}
              onMusicFileChange={handleMusicFileChange}
              onMixMusic={handleMixMusic}
              editPrompt={state.editPrompt}
              setEditPrompt={prompt => setState(prevState => ({ ...prevState, editPrompt: prompt }))}
              onGenerateEdit={() => handleGenerateClick(true)}
              isLoading={state.isLoadingVideo || state.isLoadingAudio}
              apiKeySelected={state.apiKeySelected}
              generatedVideo={state.generatedVideo}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default App;