"use client";

import { useState, useEffect, useRef } from 'react';
import { X, Camera, RotateCw, ChevronLeft, ChevronRight, Check, Trash2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useCamera } from '@/hooks/useCamera';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (photo: string) => void;
  existingPhotos?: string[];
}

export function CameraModal({ isOpen, onClose, onCapture, existingPhotos = [] }: CameraModalProps) {
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const { stream, error, videoRef, canvasRef, startCamera, stopCamera, switchCamera, capturePhoto, facingMode, isActive } = useCamera();

  useEffect(() => {
    if (isOpen) {
      startCamera();
      setCapturedPhotos(existingPhotos || []);
    } else {
      stopCamera();
      setCapturedPhotos([]);
      setShowPreview(false);
      setPreviewIndex(0);
    }
    return () => stopCamera();
  }, [isOpen, existingPhotos, startCamera, stopCamera]);

  const allPhotos = [...existingPhotos, ...capturedPhotos];

  const handleCapture = () => {
    const photo = capturePhoto();
    if (photo) {
      setCapturedPhotos(prev => [...prev, photo]);
    }
  };

  const handleConfirm = () => {
    if (showPreview && allPhotos[previewIndex]) {
      onCapture(allPhotos[previewIndex]);
      onClose();
    } else if (!showPreview && capturedPhotos.length > 0) {
      onCapture(capturedPhotos[capturedPhotos.length - 1]);
      onClose();
    }
  };

  const handleDelete = () => {
    if (showPreview) {
      if (previewIndex < existingPhotos.length) {
        // Can't delete existing photos from here
      } else {
        const capturedIndex = previewIndex - existingPhotos.length;
        setCapturedPhotos(prev => prev.filter((_, i) => i !== capturedIndex));
        if (previewIndex > 0) setPreviewIndex(prev => prev - 1);
      }
    } else if (capturedPhotos.length > 0) {
      setCapturedPhotos(prev => prev.slice(0, -1));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">
      <div className="w-full h-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="text-lg font-semibold text-white">Camera</h2>
          <div className="flex items-center gap-2">
            {showPreview && allPhotos.length > 1 && (
              <>
                <Button variant="ghost" size="icon" onClick={() => setPreviewIndex(Math.max(0, previewIndex - 1))} disabled={previewIndex === 0} className="text-white">
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setPreviewIndex(Math.min(allPhotos.length - 1, previewIndex + 1))} disabled={previewIndex === allPhotos.length - 1} className="text-white">
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </>
            )}
            <Button variant="ghost" size="icon" onClick={onClose} className="text-white">
              <X className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* Camera View / Preview */}
        <div className="flex-1 relative overflow-hidden bg-black">
          {showPreview && allPhotos[previewIndex] ? (
            <div className="w-full h-full flex items-center justify-center">
              <img src={allPhotos[previewIndex]} alt="Preview" className="max-w-full max-h-full object-contain" />
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
                style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
              />
              {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-white p-4 text-center">
                  <p>{error}</p>
                  <p className="text-sm text-gray-400 mt-2">Please allow camera access in browser settings</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between p-4 border-t border-white/10 bg-black/50">
          <div className="flex items-center gap-2">
            {capturedPhotos.length > 0 && !showPreview && (
              <Button variant="outline" size="sm" onClick={() => setShowPreview(true)} className="text-white border-white/20">
                <Check className="w-4 h-4 mr-2" />
                Use Photos ({capturedPhotos.length})
              </Button>
            )}
            {showPreview && (
              <Button variant="outline" size="sm" onClick={() => setShowPreview(false)} className="text-white border-white/20">
                <X className="w-4 h-4 mr-2" />
                Retake
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={switchCamera} className="text-white" disabled={!isActive}>
              <RotateCw className="w-6 h-6" />
            </Button>
            {showPreview ? (
              <Button variant="destructive" size="icon" onClick={handleDelete} className="text-white">
                <Trash2 className="w-6 h-6" />
              </Button>
            ) : (
              <Button 
                size="lg" 
                onClick={handleCapture} 
                disabled={!isActive}
                className="w-16 h-16 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center"
              >
                <Camera className="w-8 h-8 text-white" />
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {showPreview && (
              <Button variant="outline" size="sm" onClick={handleConfirm} className="text-white border-white/20">
                <Check className="w-4 h-4 mr-2" />
                Confirm
              </Button>
            )}
          </div>
        </div>

        {/* Thumbnail strip */}
        {(capturedPhotos.length > 0 || existingPhotos.length > 0) && !showPreview && (
          <div className="p-4 border-t border-white/10 bg-black/50">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {existingPhotos.map((photo, i) => (
                <div key={`existing-${i}`} className="w-20 h-20 flex-shrink-0 relative rounded-lg overflow-hidden border-2 border-white/30">
                  <img src={photo} alt={`Existing ${i + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
              {capturedPhotos.map((photo, i) => (
                <div key={`captured-${i}`} className="w-20 h-20 flex-shrink-0 relative rounded-lg overflow-hidden border-2 border-orange-500">
                  <img src={photo} alt={`Captured ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCapturedPhotos(prev => prev.filter((_, idx) => idx !== i));
                    }}
                    className="absolute top-1 right-1 w-5 h-5 bg-red-500/90 text-white rounded-full flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}