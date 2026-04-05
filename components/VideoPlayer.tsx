import React, { useState, useRef } from 'react';
import VideoTrimmer from './VideoTrimmer'; // Import the new trimmer component

interface VideoPlayerProps {
  videoUrl: string;
  onEditRequest?: () => void;
  onApplyTrim: (startTime: number, endTime: number) => void;
  isTrimming: boolean; // Prop to indicate if trimming is in progress (placeholder)
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl, onEditRequest, onApplyTrim, isTrimming }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showTrimmer, setShowTrimmer] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `etsy-listing-video-${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setVideoDuration(videoRef.current.duration);
    }
  };

  return (
    <div className="w-full bg-black rounded-lg shadow-lg overflow-hidden relative">
      <video
        ref={videoRef}
        controls
        src={videoUrl}
        className="w-full h-auto max-h-96 object-contain"
        onLoadedMetadata={handleLoadedMetadata}
      ></video>
      <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-gray-800 text-white gap-2">
        <button
          onClick={handleDownload}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md flex items-center justify-center w-full sm:w-auto"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          Download Video
        </button>
        <button
          onClick={() => setShowTrimmer(!showTrimmer)}
          className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md flex items-center justify-center w-full sm:w-auto"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-4m-4 4l-4-4m4 4v7h-3l-4-4m4 4v-7h-3l-4-4m7-6h3l4 4m-4-4h3l4 4m-7 6v-7h3l4 4"></path>
          </svg>
          Trim Video {showTrimmer ? '(Close)' : '(Open)'}
        </button>
        {onEditRequest && (
          <button
            onClick={onEditRequest}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md flex items-center justify-center w-full sm:w-auto"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
            </svg>
            Edit with Prompt
          </button>
        )}
      </div>

      {showTrimmer && videoDuration > 0 && (
        <VideoTrimmer
          videoUrl={videoUrl}
          videoDuration={videoDuration}
          onApplyTrim={onApplyTrim}
          isTrimming={isTrimming}
          onClose={() => setShowTrimmer(false)}
        />
      )}
    </div>
  );
};

export default VideoPlayer;