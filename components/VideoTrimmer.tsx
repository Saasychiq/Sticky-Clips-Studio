import React, { useState, useRef, useEffect } from 'react';

interface VideoTrimmerProps {
  videoUrl: string;
  videoDuration: number;
  onApplyTrim: (startTime: number, endTime: number) => void;
  isTrimming: boolean; // Indicates if an actual trim operation is in progress (placeholder)
  onClose: () => void; // Callback to close the trimmer
}

const VideoTrimmer: React.FC<VideoTrimmerProps> = ({
  videoUrl,
  videoDuration,
  onApplyTrim,
  isTrimming,
  onClose,
}) => {
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(videoDuration);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Reset end time if duration changes (e.g., new video loaded)
    setEndTime(videoDuration);
    setStartTime(0);
  }, [videoDuration]);

  // Ensure start time doesn't exceed end time and vice-versa
  useEffect(() => {
    if (startTime > endTime) {
      setEndTime(startTime);
    }
    if (endTime < startTime) {
      setStartTime(endTime);
    }
  }, [startTime, endTime]);

  const formatTime = (timeInSeconds: number) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    const milliseconds = Math.floor((timeInSeconds * 1000) % 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  return (
    <div className="mt-6 p-6 bg-purple-50 rounded-lg shadow-md border border-purple-200 relative">
      <h3 className="text-2xl font-bold text-purple-800 mb-4">Trim Video</h3>
      <button
        onClick={onClose}
        className="absolute top-4 right-4 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold"
        aria-label="Close trimmer"
      >
        &times;
      </button>
      <p className="text-gray-600 mb-4">
        Select the start and end points to define your desired video segment.
        Note: Actual trimming and saving a new video requires dedicated client-side libraries
        (like FFmpeg.wasm) or a backend service, and is not directly handled by the Gemini API.
        This feature currently displays a placeholder message upon applying trim.
      </p>

      <div className="mb-4">
        <video
          ref={videoRef}
          src={videoUrl}
          controls={false} // No native controls, we'll control it
          className="w-full max-h-48 object-contain rounded-md bg-black"
          onLoadedMetadata={() => {
            if (videoRef.current) {
              videoRef.current.currentTime = startTime; // Sync preview with start time
            }
          }}
        />
        <div className="flex justify-between text-sm text-gray-700 mt-2">
          <span>{formatTime(startTime)}</span>
          <span>{formatTime(endTime)}</span>
        </div>
      </div>

      <div className="space-y-4">
        {/* Start Time Controls */}
        <div>
          <label htmlFor="start-time" className="block text-sm font-medium text-gray-700 mb-2">
            Start Time ({formatTime(startTime)})
          </label>
          <input
            id="start-time"
            type="range"
            min="0"
            max={videoDuration}
            step="0.1"
            value={startTime}
            onChange={(e) => {
              const newTime = Number(e.target.value);
              setStartTime(newTime);
              handleSeek(newTime);
            }}
            className="w-full h-8 appearance-none bg-blue-200 rounded-lg outline-none slider-thumb-blue"
          />
          <input
            type="number"
            min="0"
            max={videoDuration}
            step="0.1"
            value={startTime.toFixed(1)}
            onChange={(e) => {
              const newTime = Math.max(0, Math.min(videoDuration, Number(e.target.value)));
              setStartTime(newTime);
              handleSeek(newTime);
            }}
            className="mt-2 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
          />
        </div>

        {/* End Time Controls */}
        <div>
          <label htmlFor="end-time" className="block text-sm font-medium text-gray-700 mb-2">
            End Time ({formatTime(endTime)})
          </label>
          <input
            id="end-time"
            type="range"
            min="0"
            max={videoDuration}
            step="0.1"
            value={endTime}
            onChange={(e) => {
              const newTime = Number(e.target.value);
              setEndTime(newTime);
              handleSeek(newTime);
            }}
            className="w-full h-8 appearance-none bg-green-200 rounded-lg outline-none slider-thumb-green"
          />
          <input
            type="number"
            min="0"
            max={videoDuration}
            step="0.1"
            value={endTime.toFixed(1)}
            onChange={(e) => {
              const newTime = Math.max(0, Math.min(videoDuration, Number(e.target.value)));
              setEndTime(newTime);
              handleSeek(newTime);
            }}
            className="mt-2 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2"
          />
        </div>

        <button
          onClick={() => onApplyTrim(startTime, endTime)}
          disabled={isTrimming || startTime >= endTime || videoDuration === 0}
          className={`mt-6 w-full py-3 px-6 rounded-md font-bold text-lg shadow-lg transition duration-300
            ${isTrimming || startTime >= endTime || videoDuration === 0
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-purple-600 hover:bg-purple-700 text-white'
            }`}
        >
          {isTrimming ? 'Applying Trim...' : 'Apply Trim (Placeholder)'}
        </button>
      </div>
    </div>
  );
};

export default VideoTrimmer;