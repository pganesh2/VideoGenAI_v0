import { Card, CardContent } from "@/components/ui/card";
import { type VideoGeneration } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

interface GenerationProgressProps {
  videoId: string;
  onComplete: (video: VideoGeneration) => void;
  onError: (error: string) => void;
}

export function GenerationProgress({
  videoId,
  onComplete,
  onError,
}: GenerationProgressProps) {
  const [progress, setProgress] = useState(0);

  const { data: video } = useQuery({
    queryKey: ["/api/video-generations", videoId],
    refetchInterval: 5000, // Poll every 5 seconds
    enabled: !!videoId,
  });

  useEffect(() => {
    if (video) {
      if (video.status === "completed") {
        setProgress(100);
        onComplete(video);
      } else if (video.status === "failed") {
        onError(video.errorMessage || "Generation failed");
      } else if (video.status === "generating") {
        // Simulate progress based on time
        const elapsed = Date.now() - new Date(video.createdAt).getTime();
        const estimatedDuration = 120000; // 2 minutes
        const calculatedProgress = Math.min(90, (elapsed / estimatedDuration) * 100);
        setProgress(calculatedProgress);
      }
    }
  }, [video, onComplete, onError]);

  if (!video) return null;

  const getStepStatus = (step: string) => {
    switch (video.status) {
      case "pending":
        return "pending";
      case "generating":
        if (video.imageUrl) {
          return step === "image" ? "completed" : step === "video" ? "active" : "pending";
        }
        return step === "image" ? "active" : "pending";
      case "completed":
        return "completed";
      case "failed":
        return "failed";
      default:
        return "pending";
    }
  };

  return (
    <Card className="mt-6 bg-dark-bg border-dark-border">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-300">Generating your video...</span>
          <span className="text-sm text-accent" data-testid="text-progress">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2 mb-4">
          <div
            className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            {getStepStatus("image") === "completed" ? (
              <svg className="w-4 h-4 text-success mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : getStepStatus("image") === "active" ? (
              <svg className="w-4 h-4 text-accent mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-4 h-4 text-slate-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
            )}
            <span className={getStepStatus("image") === "completed" ? "text-white" : getStepStatus("image") === "active" ? "text-accent" : "text-slate-500"}>
              Creating image with Leonardo AI
            </span>
          </div>
          <div className="flex items-center">
            {getStepStatus("video") === "completed" ? (
              <svg className="w-4 h-4 text-success mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : getStepStatus("video") === "active" ? (
              <svg className="w-4 h-4 text-accent mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-4 h-4 text-slate-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
            )}
            <span className={getStepStatus("video") === "completed" ? "text-white" : getStepStatus("video") === "active" ? "text-accent" : "text-slate-500"}>
              Generating video with Hailuo AI
            </span>
          </div>
          <div className="flex items-center">
            {video.status === "completed" ? (
              <svg className="w-4 h-4 text-success mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-slate-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
            )}
            <span className={video.status === "completed" ? "text-white" : "text-slate-500"}>
              Processing final output
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
