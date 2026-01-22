'use client';

import { Camera, CameraOff, MapPin, Settings, RotateCcw, X, Check, GalleryVerticalEnd } from 'lucide-react';
import { useState } from 'react';

const PhotoCapture = () => {
  const [cameraMode, setCameraMode] = useState<'front' | 'back'>('back');
  const [flashMode, setFlashMode] = useState<'off' | 'on' | 'auto'>('off');
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);

  const toggleCameraMode = () => {
    setCameraMode(cameraMode === 'back' ? 'front' : 'back');
  };

  const toggleFlash = () => {
    setFlashMode(prev => {
      if (prev === 'off') return 'on';
      if (prev === 'on') return 'auto';
      return 'off';
    });
  };

  const capturePhoto = () => {
    setIsCapturing(true);
    // Simulate photo capture
    setTimeout(() => {
      setCapturedPhotos([...capturedPhotos, `photo-${Date.now()}`]);
      setIsCapturing(false);
    }, 500);
  };

  return (
    <div className="flex flex-col h-screen bg-black text-white">
      {/* Header */}
      <header className="p-4 flex justify-between items-center">
        <button className="p-2 rounded-full hover:bg-gray-800">
          <X className="w-6 h-6" />
        </button>
        <div className="flex space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-800">
            <GalleryVerticalEnd className="w-6 h-6" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-800">
            <Settings className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Camera Preview */}
      <div className="flex-1 relative">
        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
          <div className="text-center">
            <div className="w-64 h-64 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-dashed border-gray-600 flex items-center justify-center mx-auto">
              <div className="text-center">
                <Camera className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500">Camera preview</p>
              </div>
            </div>
          </div>
        </div>

        {/* Capture Controls */}
        <div className="absolute bottom-20 left-0 right-0 flex justify-center">
          <div className="flex items-center space-x-8">
            <button 
              className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center"
              onClick={toggleFlash}
            >
              {flashMode === 'off' ? 'setFlash' : flashMode === 'on' ? 'setFlash' : 'auto'}
            </button>
            
            <button 
              className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-transparent"
              onClick={capturePhoto}
              disabled={isCapturing}
            >
              <div className={`w-16 h-16 rounded-full ${isCapturing ? 'bg-red-500' : 'bg-white'}`}></div>
            </button>
            
            <button 
              className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center"
              onClick={toggleCameraMode}
            >
              <RotateCcw className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Thumbnail Preview */}
        {capturedPhotos.length > 0 && (
          <div className="absolute bottom-4 left-4 right-4 flex overflow-x-auto space-x-2">
            {capturedPhotos.map((photo, index) => (
              <div key={index} className="flex-shrink-0 w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center">
                <div className="w-12 h-12 bg-gray-700 rounded flex items-center justify-center">
                  <span className="text-xs">P{index + 1}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="p-4 flex justify-between items-center">
        <button className="flex flex-col items-center">
          <MapPin className="w-6 h-6 mb-1" />
          <span className="text-xs">Location</span>
        </button>
        <button className="flex flex-col items-center">
          <CameraOff className="w-6 h-6 mb-1" />
          <span className="text-xs">Lock</span>
        </button>
        <button className="flex flex-col items-center">
          <Check className="w-6 h-6 mb-1" />
          <span className="text-xs">Done</span>
        </button>
      </div>
    </div>
  );
};

export default PhotoCapture;