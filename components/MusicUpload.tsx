
import React from 'react';
import { MusicFile } from '../types';

interface MusicUploadProps {
  onFileChange: (file: MusicFile | null) => void;
  currentFile: MusicFile | null;
}

const MusicUpload: React.FC<MusicUploadProps> = ({ onFileChange, currentFile }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      const reader = new FileReader();

      reader.onloadend = () => {
        const base64String = reader.result;
        if (typeof base64String === 'string') {
          onFileChange({ file, base64: base64String });
        } else {
          console.error('FileReader did not return a string for data URL after readAsDataURL.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeFile = () => {
    onFileChange(null);
    // Reset the input value to allow re-uploading the same file
    const input = document.getElementById('music-upload') as HTMLInputElement;
    if (input) {
      input.value = '';
    }
  };

  return (
    <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
      <label htmlFor="music-upload" className="block text-sm font-medium text-gray-700 mb-2">
        Upload Background Music (Optional)
      </label>
      <input
        id="music-upload"
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="block w-full text-sm text-gray-500
          file:mr-4 file:py-2 file:px-4
          file:rounded-md file:border-0
          file:text-sm file:font-semibold
          file:bg-purple-50 file:text-purple-700
          hover:file:bg-purple-100 cursor-pointer"
      />
      {currentFile && (
        <div className="mt-4 flex items-center justify-between p-2 border rounded-md bg-white text-gray-700">
          <span className="truncate text-sm">{currentFile.file.name}</span>
          <button
            onClick={removeFile}
            className="ml-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold"
            aria-label="Remove music file"
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
};

export default MusicUpload;
