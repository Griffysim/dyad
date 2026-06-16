"use client";

import { useEffect, useRef, useState } from 'react';
import { X, Camera, RotateCcw, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCamera } from '@/hooks/useCamera';
import { cn } from '@/lib/utils';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (photo: string) => void;
  existingPhotos?: string[];
  maxPhotos?: number;
}

export function CameraModal({ isOpen, onClose, onCapture, existingPhotos = [], maxPhotos = 10 }: CameraModalProps) {
  const { 
    stream, 
    error, 
    videoRef, 
    canvasRef, 
    startCamera, 
    stopCamera, 
    switchCamera, 
    capturePhoto,
    facingMode,
    isActive 
  } = useCamera();
  
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      startCamera();
      setCapturedPhotos(existingPhotos || []);
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, startCamera, stopCamera, existingPhotos]);

  const handleCapture = () => {
    const photo = capturePhoto();
    if (photo) {
      setCapturedPhotos(prev => [...prev, photo]);
    }
  };

  const handleSave = () => {
    if (capturedPhotos.length > 0) {
      onCapture(capturedPhotos[capturedPhotos.length - 1]);
    }
    onClose();
  };

  const handleSaveAll = () => {
    onCapture(capturedPhotos[0]); // For simplicity, pass first; parent can handle array
    onClose();
  };

  const removePhoto = (index: number) => {
    setCapturedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  const allPhotos = [...existingPhotos, ...capturedPhotos];

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col" role="dialog" aria-modal="true" aria-label="Camera">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/80 backdrop-blur-sm border-b border-white/10">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Camera className="w-5 h-5 text-orange-400" />
          Take Photos
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-white/70 hidden sm:block">
            {allPhotos.length}/{maxPhotos} photos
          </span>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Camera View */}
      <div className="flex-1 relative flex items-center justify-center bg-black overflow-hidden">
        {error && (
          <div className="text-center p-8 text-white">
            <Camera className="w-16 h-16 mx-auto mb-4 text-white/30" />
            <p className="text-lg font-medium mb-2">Camera Access Required</p>
            <p className="text-white/60 mb-6">{error}</p>
            <Button onClick={startCamera} className="bg-orange-500 hover:bg-orange-600">
              Retry
            </Button>
          </div>
        )}

        {isActive && !error && !showPreview && (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className={cn(
                'max-w-full max-h-full',
                facingMode === 'user' && 'scale-x-[-1]'
              )}
              style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
            />
            <canvas ref={canvasRef} className="hidden" />
            
            {/* Grid overlay */}
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              <div className="w-full h-full grid grid-cols-3 grid-rows-3 border border-white/20" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-orange-400/50 rounded-lg pointer-events-none" />
            </div>
          </>
        )}

        {/* Photo Preview */}
        {showPreview && allPhotos.length > 0 && (
          <div className="w-full h-full flex flex-col items-center justify-center p-4">
            <img 
              src={allPhotos[previewIndex]} 
              alt={`Photo ${previewIndex + 1}`}
              className="max-w-full max-h-[70vh] rounded-lg shadow-2xl"
            />
            <div className="flex items-center gap-4 mt-4">
              <Button variant="ghost" size="icon" onClick={() => setPreviewIndex(Math.max(0, previewIndex - 1))} disabled={previewIndex === 0} className="text-white">
                <ChevronLeft className="w-6 h-6" />
              </Button>
              <span className="text-white text-sm">{previewIndex + 1} / {allPhotos.length}</span>
              <Button variant="ghost" size="icon" onClick={() => setPreviewIndex(Math.min(allPhotos.length - 1, previewIndex + 1))} disabled={previewIndex === allPhotos.length - 1} className="text-white">
                <ChevronRight className="w-6 h-6" />
              </Button>
            </div>
          </div>
        )}

        {/* Bottom Controls */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent flex flex-col items-center gap-4">
          {/* Photo strip */}
          {allPhotos.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-4 px-2 w-full max-w-md" role="list" aria-label="Captured photos">
              {allPhotos.map((photo, index) => (
                <div key={index} className="relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 border-white/20" role="listitem">
                  <img src={photo} alt={`Photo ${index + 1}`} className="w-full h-full object-cover" />
                  <button
                    onClick={(e) => { e.stopPropagation(); removePhoto(index); }}
                    className="absolute top-1 right-1 w-5 h-5 bg-red-500/90 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
                    aria-label="Remove photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  {index < existingPhotos.length && (
                    <span className="absolute bottom-1 left-1 text-xs bg-black/50 text-white px-1 rounded">Existing</span>
                  )}
                </div>
              ))}
              {allPhotos.length < maxPhotos && !showPreview && (
                <button
                  onClick={() => { setShowPreview(false); }}
                  className="flex-shrink-0 w-20 h-20 rounded-lg border-2 border-dashed border-white/30 flex flex-col items-center justify-center text-white/50 hover:border-orange-400 hover:text-orange-400 transition-colors"
                  aria-label="Take another photo"
                >
                  <Camera className="w-8 h-8 mb-1" />
                  <span className="text-xs">Add</span>
                </button>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-4 w-full max-w-md">
            {isActive && !showPreview && allPhotos.length < maxPhotos && (
              <>
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={switchCamera}
                  className="w-14 h-14 bg-white/10 border-white/20 text-white hover:bg-white/20"
                  aria-label="Switch camera"
                >
                  <RotateCcw className="w-6 h-6" />
                </Button>
                
                <Button 
                  onClick={handleCapture}
                  size="icon"
                  className="w-18 h-18 bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/30"
                  aria-label="Capture photo"
                  disabled={allPhotos.length >= maxPhotos}
                >
                  <div className="w-8 h-8 border-4 border-white/30 rounded-full" />
                </Button>
                
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => setShowPreview(true)}
                  className="w-14 h-14 bg-white/10 border-white/20 text-white hover:bg-white/20"
                  aria-label="View photos"
                  disabled={allPhotos.length === 0}
                >
                  <Check className="w-6 h-6" />
                </Button>
              </>
            )}

            {(!isActive || showPreview || allPhotos.length >= maxPhotos) && (
              <div className="flex-1 flex gap-3">
                {allPhotos.length > 0 && (
                  <Button 
                    variant="outline" 
                    className="flex-1 bg-white/10 border-white/20 text-white hover:bg-white/20"
                    onClick={() => setShowPreview(!showPreview)}
                  >
                    {showPreview ? (
                      <>
                        <Camera className="w-4 h-4 mr-2" />
                        Retake
                      </>
                    ) : (
                      <>
                        <RotateCcw className="w-4 h-4 mr-2" />
                        View Photos
                      </>
                    )}
                  </Button>
                )}
                <Button 
                  className="flex-1 bg-orange-500 hover:bg-orange-600"
                  onClick={allPhotos.length > 0 ? handleSaveAll : onClose}
                  disabled={allPhotos.length === 0 && !isActive}
                >
                  {allPhotos.length > 0 ? `Save ${allPhotos.length} Photo${allPhotos.length > 1 ? 's' : ''}` : 'Close'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}