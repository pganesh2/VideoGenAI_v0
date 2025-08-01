import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type VideoGeneration } from "@shared/schema";
import { format } from "date-fns";

interface VideoPlayerProps {
  video: VideoGeneration | null;
  onRegenerate: () => void;
}

export function VideoPlayer({ video, onRegenerate }: VideoPlayerProps) {
  const handleDownload = () => {
    if (video?.videoUrl) {
      const link = document.createElement("a");
      link.href = video.videoUrl;
      link.download = `animal-video-${video.id}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleShare = async () => {
    if (video?.videoUrl && navigator.share) {
      try {
        await navigator.share({
          title: "AnimalAI Generated Video",
          text: video.prompt,
          url: video.videoUrl,
        });
      } catch (err) {
        // Fallback to copying to clipboard
        navigator.clipboard.writeText(video.videoUrl);
      }
    } else if (video?.videoUrl) {
      navigator.clipboard.writeText(video.videoUrl);
    }
  };

  return (
    <Card className="bg-dark-surface border-dark-border">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold flex items-center text-white">
          <svg
            className="w-6 h-6 text-secondary mr-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2M7 4h10l2 14H5l2-14z"
            />
          </svg>
          Generated Video
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="aspect-video bg-dark-bg rounded-lg overflow-hidden border border-dark-border mb-4">
          {!video || video.status !== "completed" || !video.videoUrl ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
              <svg
                className="w-16 h-16 mb-4 text-slate-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <p className="text-lg font-medium mb-2">No video generated yet</p>
              <p className="text-sm text-center max-w-sm">
                Enter a prompt and click "Generate Video" to create your animal
                video
              </p>
            </div>
          ) : (
            <video
              className="w-full h-full object-cover"
              controls
              data-testid="video-player"
            >
              <source src={video.videoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          )}
        </div>

        {video && video.status === "completed" && video.videoUrl && (
          <>
            <div className="flex flex-wrap gap-3 mb-6">
              <Button
                onClick={handleDownload}
                variant="outline"
                className="flex-1 bg-dark-bg hover:bg-slate-700 text-white border-dark-border"
                data-testid="button-download"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Download
              </Button>
              <Button
                onClick={handleShare}
                variant="outline"
                className="flex-1 bg-dark-bg hover:bg-slate-700 text-white border-dark-border"
                data-testid="button-share"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
                  />
                </svg>
                Share
              </Button>
              <Button
                onClick={onRegenerate}
                className="bg-gradient-to-r from-primary to-secondary hover:from-primary-dark hover:to-primary text-white"
                data-testid="button-regenerate"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Regenerate
              </Button>
            </div>

            <div className="p-4 bg-dark-bg rounded-lg">
              <div className="flex items-center justify-between text-sm mb-2">
                <div className="text-slate-400">
                  <svg
                    className="w-4 h-4 inline mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Generated: {format(new Date(video.createdAt), "PPp")}
                </div>
                <div className="text-slate-400">
                  <svg
                    className="w-4 h-4 inline mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2"
                    />
                  </svg>
                  Duration: {video.duration}s
                </div>
              </div>
              <div className="text-sm text-slate-300">
                <strong>Prompt:</strong> {video.prompt}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
