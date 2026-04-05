
import React from 'react';
import { FileWithBase64 } from '../types'; // Import the new interface

interface FileUploadProps {
  onFilesChange: (files: FileWithBase64[]) => void;
  currentFiles: FileWithBase64[];
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesChange, currentFiles }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      // Explicitly type the array of Promises
      const fileReaders: Promise<FileWithBase64>[] = [];

      // Explicitly type 'file' as File
      Array.from(event.target.files).forEach((file: File) => {
        // Explicitly type the Promise being created
        fileReaders.push(
          new Promise<FileWithBase64>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const base64String = reader.result;
              // Ensure reader.result is a string before resolving
              if (typeof base64String === 'string') {
                resolve({ file, base64: base64String });
              } else {
                // Log an error or handle the case where result is not a string
                console.error('FileReader did not return a string for data URL after readAsDataURL.');
                // Depending on requirements, you might want to reject the promise or resolve with a default/null value
                // For now, assuming successful string conversion per existing logic.
              }
            };
            reader.readAsDataURL(file);
          })
        );
      });

      Promise.all(fileReaders).then((results) => {
        onFilesChange([...currentFiles, ...results]);
      });
    }
  };

  const removeFile = (index: number) => {
    const updatedFiles = currentFiles.filter((_, i) => i !== index);
    onFilesChange(updatedFiles);
  };

  return (
    <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
      <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-2">
        Upload Product Photo(s)
      </label>
      <input
        id="file-upload"
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="block w-full text-sm text-gray-500
          file:mr-4 file:py-2 file:px-4
          file:rounded-md file:border-0
          file:text-sm file:font-semibold
          file:bg-blue-50 file:text-blue-700
          hover:file:bg-blue-100 cursor-pointer"
      />
      <div className="mt-4 flex flex-wrap gap-4">
        {currentFiles.map((file, index) => (
          <div key={index} className="relative w-24 h-24 rounded-md overflow-hidden shadow-md">
            <img src={file.base64} alt={`preview ${index}`} className="w-full h-full object-cover" />
            <button
              onClick={() => removeFile(index)}
              className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold"
              aria-label="Remove image"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FileUpload;