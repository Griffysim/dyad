"use client";

import { useState, useRef, useCallback, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Camera, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useCamera } from '@/hooks/useCamera';
import { cn } from '@/lib/utils';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (photo: string) => void;
  existingPhotos?: string[];
}

export function CameraModal({ isOpen, onClose, onCapture, existingPhotos = [] }: CameraModalProps) {
  const { stream, error, videoRef, canvasRef, startCamera, stopCamera, switchCamera, capturePhoto, facingMode } = useCamera();
  const [previewIndex, setPreviewIndex] = useState(0);
  const [allPhotos, setAllPhotos] = useState<string[]>(existingPhotos);

  useEffect(() => {
    if (isOpen && !stream) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, stream, startCamera, stopCamera]);

  const handleCapture = useCallback(() => {
    const photo = capturePhoto();
    if (photo) {
      setAllPhotos(prev => [...prev, photo]);
      onCapture(photo);
    }
  }, [capturePhoto, onCapture]);

  const handleUsePhoto = () => {
    if (allPhotos[previewIndex]) {
      onCapture(allPhotos[previewIndex]);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full h-[90vh] p-0">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle>Capture Photo</DialogTitle>
        </DialogHeader>
        <div className="p-4 space-y-4">
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400">
              {error}
            </div>
          )}
          
          <div className="relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
            {stream ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <Camera className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-500 dark:text-gray-400">Camera not available</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={switchCamera} disabled={!stream}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Switch Camera
            </Button>
            
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={() => setPreviewIndex(Math.max(0, previewIndex - 1))} disabled={previewIndex === 0}>
                <ChevronLeft className="w-6 h-6" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setPreviewIndex(Math.min(allPhotos.length - 1, previewIndex + 1))} disabled={previewIndex === allPhotos.length - 1}>
                <ChevronRight className="w-6 h-6" />
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleCapture} disabled={!stream} className="flex-1">
              <Camera className="w-4 h-4 mr-2" />
              Capture
            </Button>
            <Button onClick={handleUsePhoto} disabled={allPhotos.length === 0} className="flex-1">
              Use This Photo
            </Button>
          </div>

          {allPhotos.length > 0 && (
            <div className="grid grid-cols-6 gap-2">
              {allPhotos.map((photo, i) => (
                <button
                  key={i}
                  onClick={() => setPreviewIndex(i)}
                  className={cn(
                    "aspect-square rounded-lg overflow-hidden border-2 transition-all",
                    previewIndex === i ? 'border-orange-500' : 'border-transparent'
                  )}
                >
                  <img src={photo} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}