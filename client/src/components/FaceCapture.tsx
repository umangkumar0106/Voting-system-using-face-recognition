import { useRef, useEffect, useState, useCallback } from "react";
import Webcam from "react-webcam";
import * as faceapi from "face-api.js";
import { Loader2, Camera, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FaceCaptureProps {
  onCapture: (descriptor: number[]) => void;
  isProcessing?: boolean;
  label?: string;
}

export function FaceCapture({ onCapture, isProcessing, label = "Capture Face" }: FaceCaptureProps) {
  const webcamRef = useRef<Webcam>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [detectionError, setDetectionError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = "https://justadudewhohacks.github.io/face-api.js/models";
        await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        setIsModelLoaded(true);
      } catch (err) {
        console.error("Failed to load face-api models", err);
        setDetectionError("Failed to load face detection models. Please refresh.");
      }
    };
    loadModels();
  }, []);

  const capture = useCallback(async () => {
    if (!webcamRef.current) return;
    setIsCapturing(true);
    setDetectionError(null);

    const imageSrc = webcamRef.current.getScreenshot();
    
    if (!imageSrc) {
      setDetectionError("Could not capture image from camera.");
      setIsCapturing(false);
      return;
    }

    try {
      // Create an HTMLImageElement from the base64 screenshot
      const img = new Image();
      img.src = imageSrc;
      await new Promise((resolve) => { img.onload = resolve; });

      // Detect face
      const detection = await faceapi.detectSingleFace(img).withFaceLandmarks().withFaceDescriptor();

      if (!detection) {
        setDetectionError("No face detected. Please center your face and try again.");
        setIsCapturing(false);
        return;
      }

      // Convert Float32Array to number array
      const descriptorArray = Array.from(detection.descriptor);
      onCapture(descriptorArray);
      
    } catch (err) {
      console.error(err);
      setDetectionError("Face detection failed. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  }, [onCapture]);

  if (!isModelLoaded) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-muted/20 rounded-xl border-2 border-dashed border-muted animate-pulse">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground font-medium">Loading AI Models...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl bg-black aspect-video shadow-inner">
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          videoConstraints={{ facingMode: "user" }}
          className="w-full h-full object-cover"
        />
        
        {/* Overlay Guidelines */}
        <div className="absolute inset-0 border-2 border-primary/30 rounded-2xl pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-64 border-2 border-dashed border-white/50 rounded-full" />
        </div>

        {isCapturing && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
            <Loader2 className="w-12 h-12 text-white animate-spin" />
          </div>
        )}
      </div>

      {detectionError && (
        <div className="flex items-center gap-2 p-3 text-sm text-destructive bg-destructive/10 rounded-lg">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <p>{detectionError}</p>
        </div>
      )}

      <Button 
        onClick={capture} 
        disabled={isCapturing || isProcessing}
        className="w-full h-12 text-lg gap-2 shadow-lg"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Camera className="w-5 h-5" />
            {label}
          </>
        )}
      </Button>
    </div>
  );
}
