
import React, { useState, useCallback } from 'react';
import { UploadIcon } from './icons';

interface PosterUploadProps {
  onUpload: (file: File) => void;
  isLoading: boolean;
}

const PosterUpload: React.FC<PosterUploadProps> = ({ onUpload, isLoading }) => {
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      onUpload(file);
    }
  }, [onUpload]);
  
  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type === "image/jpeg" || file.type === "image/png")) {
       setFileName(file.name);
       onUpload(file);
    }
  }, [onUpload]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Upload Poster</h2>
      <label onDragOver={handleDragOver} onDrop={handleDrop} className="flex justify-center w-full h-32 px-4 transition bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-400 focus:outline-none">
          <span className="flex items-center space-x-2">
              <UploadIcon className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              <span className="font-medium text-gray-600 dark:text-gray-400">
                  {fileName || 'Drop files to Attach, or browse'}
              </span>
          </span>
          <input type="file" name="file_upload" className="hidden" accept=".jpg,.jpeg,.png" onChange={handleFileChange} disabled={isLoading} />
      </label>
      <button 
        onClick={() => document.querySelector<HTMLInputElement>('input[name="file_upload"]')?.click()}
        disabled={isLoading}
        className="mt-4 w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300"
      >
        {isLoading ? 'Analyzing...' : 'Choose File & Analyze'}
      </button>
    </div>
  );
};

export default PosterUpload;
