import { GoogleGenAI, Modality, Video, Operation, GenerateVideosResponse } from '@google/genai';
import { VideoGenerationConfig, TextOverlayConfig, FilterConfig, TransitionConfig } from '../types';
import { VEO_MODEL_FAST, TTS_MODEL } from '../constants';

/**
 * Checks if an API key is selected and prompts the user to select one if not.
 * @returns {Promise<boolean>} True if an API key is selected, false otherwise.
 */
export async function checkAndSelectApiKey(): Promise<boolean> {
  // Check if window.aistudio exists before trying to access its properties.
  if (typeof window.aistudio === 'undefined' || typeof window.aistudio.hasSelectedApiKey === 'undefined') {
    console.warn('window.aistudio is not available. API key selection will not be prompted.');
    // Assume API_KEY is available via environment for local dev if aistudio is missing.
    return true;
  }

  const hasKey = await window.aistudio.hasSelectedApiKey();
  if (!hasKey) {
    alert(
      'Please select an API key to use the Veo video generation feature. ' +
      'A link to the billing documentation (ai.google.dev/gemini-api/docs/billing) will be provided in the dialog.'
    );
    await window.aistudio.openSelectKey();
    // Assume key selection was successful to avoid race conditions.
    return true;
  }
  return true;
}

/**
 * Encodes a Uint8Array to a base64 string.
 * @param bytes The Uint8Array to encode.
 * @returns The base64 encoded string.
 */
function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Decodes a base64 string to a Uint8Array.
 * @param base64 The base64 string to decode.
 * @returns The decoded Uint8Array.
 */
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Decodes raw PCM audio data into an AudioBuffer.
 * @param data The raw PCM audio data (Uint8Array).
 * @param ctx The AudioContext.
 * @param sampleRate The sample rate of the audio.
 * @param numChannels The number of audio channels.
 * @returns A Promise that resolves to an AudioBuffer.
 */
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


/**
 * Generates a video using the Veo model.
 * @param prompt The text prompt for video generation.
 * @param imageBase64 The base64 encoded starting image (optional).
 * @param previousVideo The previous video object for extension (optional).
 * @param config Video generation configuration (aspect ratio, resolution).
 * @param textOverlayConfig Configuration for text overlay.
 * @param filterConfig Configuration for video filters.
 * @param transitionConfig Configuration for video transitions.
 * @param setLoadingMessage Callback to update loading messages.
 * @returns A Promise that resolves to the URL and Video object of the generated video.
 */
export async function generateVideo(
  prompt: string,
  imageBase64: string | null,
  previousVideo: Video | null,
  config: VideoGenerationConfig,
  textOverlayConfig: TextOverlayConfig,
  filterConfig: FilterConfig,
  transitionConfig: TransitionConfig,
  setLoadingMessage: (message: string) => void,
): Promise<{ url: string; videoData: Video }> {
  // Create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let operation: Operation<GenerateVideosResponse>;

  let combinedPrompt = prompt;

  // Incorporate advanced editing configurations into the prompt
  if (textOverlayConfig.text && textOverlayConfig.position !== 'none') {
    combinedPrompt += ` Add a text overlay "${textOverlayConfig.text}" in a ${textOverlayConfig.font} style with ${textOverlayConfig.color} color at the ${textOverlayConfig.position} of the screen.`;
  }
  if (filterConfig.type !== 'none') {
    combinedPrompt += ` Apply a ${filterConfig.type} filter with an intensity of ${filterConfig.intensity}%.`;
  }
  if (transitionConfig.type !== 'none' && transitionConfig.duration > 0) {
    combinedPrompt += ` Use a ${transitionConfig.type} transition lasting ${transitionConfig.duration} seconds.`;
  }

  const requestBody: any = {
    model: VEO_MODEL_FAST,
    prompt: combinedPrompt, // Use the combined prompt
    config: {
      numberOfVideos: 1,
      resolution: config.resolution,
      aspectRatio: config.aspectRatio,
    },
  };

  if (previousVideo) {
    requestBody.video = previousVideo;
    setLoadingMessage('Extending/Editing video with new prompt...');
  } else if (imageBase64) {
    // The base64 string from FileReader includes a prefix like "data:image/jpeg;base64,"
    // which needs to be removed for the API. We also extract the mime type.
    const parts = imageBase64.split(',');
    if (parts.length !== 2) {
      throw new Error('Invalid base64 image format. Expected a data URL.');
    }
    const mimeTypeMatch = parts[0].match(/data:(.*);base64/);
    if (!mimeTypeMatch || mimeTypeMatch.length < 2) {
      throw new Error('Could not determine mime type from base64 string.');
    }
    const mimeType = mimeTypeMatch[1];
    const base64Data = parts[1];

    requestBody.image = {
      imageBytes: base64Data,
      mimeType: mimeType,
    };
    setLoadingMessage('Generating video from image and prompt...');
  } else {
    setLoadingMessage('Generating video from prompt...');
  }

  operation = await ai.models.generateVideos(requestBody);

  setLoadingMessage('Video generation started. This may take a few minutes...');

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
    setLoadingMessage('Still generating video... hang tight!');
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  // Explicitly check for operation.error after it's done
  if (operation.error) {
    throw new Error(`Video generation failed: ${operation.error.message || JSON.stringify(operation.error)}`);
  }

  if (operation.response?.generatedVideos?.[0]?.video?.uri) {
    const downloadLink = operation.response.generatedVideos[0].video.uri;
    // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
    const videoUrl = `${downloadLink}&key=${process.env.API_KEY}`;
    const videoData = operation.response.generatedVideos[0].video;
    setLoadingMessage('Video generated successfully!');
    return { url: videoUrl, videoData: videoData };
  } else {
    throw new Error('Video generation failed: No video URI found in response, or response was malformed.');
  }
}

/**
 * Generates speech from text using the TTS model.
 * @param text The text to convert to speech.
 * @returns A Promise that resolves to a base64 encoded audio string.
 */
export async function generateSpeech(text: string): Promise<string> {
  // Create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: TTS_MODEL,
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, // A pleasant voice
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('Speech generation failed: No audio data in response.');
  }
  return base64Audio;
}

/**
 * Plays a base64 encoded audio string.
 * @param base64Audio The base64 encoded audio string.
 */
export async function playAudio(base64Audio: string): Promise<void> {
  // Use AudioContext directly, as webkitAudioContext is deprecated.
  const outputAudioContext = new (window.AudioContext)({ sampleRate: 24000 });
  const outputNode = outputAudioContext.createGain();

  try {
    const audioBuffer = await decodeAudioData(
      decode(base64Audio),
      outputAudioContext,
      24000,
      1, // Assuming mono channel for simplicity. TTS typically generates mono.
    );

    const source = outputAudioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(outputNode);
    outputNode.connect(outputAudioContext.destination);
    source.start();
  } catch (error) {
    console.error('Error playing audio:', error);
    alert('Failed to play audio. Please check console for details.');
  }
}

/**
 * Placeholder function for mixing audio with video.
 * This functionality requires dedicated video/audio processing libraries or a backend service,
 * which are beyond the scope of direct Gemini API generation.
 * @param videoUrl The URL of the video to mix with.
 * @param audioFile The uploaded music file.
 */
export async function mixAudioWithVideo(videoUrl: string, audioFile: File): Promise<string> {
  console.warn('mixAudioWithVideo: This is a placeholder function.');
  console.info('To implement actual audio mixing, you would need a client-side library (e.g., FFmpeg.wasm) or a backend service.');
  alert('Advanced music mixing functionality is not yet available. This feature would require dedicated video processing tools.');
  return Promise.resolve(videoUrl); // Return original video URL as a fallback
}