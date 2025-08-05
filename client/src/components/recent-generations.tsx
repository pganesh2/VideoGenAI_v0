import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type VideoGeneration } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

interface RecentGenerationsProps {
  onVideoSelect: (video: VideoGeneration) => void;
}

export function RecentGenerations({ onVideoSelect }: RecentGenerationsProps) {
  const { data: recentVideos, isLoading } = useQuery<VideoGeneration[]>({
    queryKey: ["/api/video-generations"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="mt-12">
        <h3 className="text-2xl font-semibold mb-6 flex items-center text-white">
          <svg className="w-6 h-6 text-accent mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Recent Generations
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-dark-surface border border-dark-border rounded-xl overflow-hidden animate-pulse">
              <div className="aspect-video bg-slate-700" />
              <div className="p-4">
                <div className="h-4 bg-slate-700 rounded mb-2" />
                <div className="h-3 bg-slate-700 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!recentVideos || recentVideos.length === 0) {
    return (
      <div className="mt-12">
        <h3 className="text-2xl font-semibold mb-6 flex items-center text-white">
          <svg className="w-6 h-6 text-accent mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Recent Generations
        </h3>
        <div className="text-center py-8 text-slate-400">
          <p>No video generations yet. Create your first animal video above!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <h3 className="text-2xl font-semibold mb-6 flex items-center text-white">
        <svg className="w-6 h-6 text-accent mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Recent Generations
      </h3>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {recentVideos.map((video: VideoGeneration) => (
          <Card
            key={video.id}
            className="bg-dark-surface border-dark-border rounded-xl overflow-hidden hover:border-primary/50 transition-colors cursor-pointer"
            onClick={() => video.status === "completed" && onVideoSelect(video)}
            data-testid={`card-video-${video.id}`}
          >
            <div className="aspect-video bg-dark-bg relative">
              {video.status === "completed" && video.videoUrl ? (
                <>
                  <video
                    className="w-full h-full object-cover"
                    muted
                    preload="metadata"
                  >
                    <source src={video.videoUrl} type="video/mp4" />
                  </video>
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <Button size="sm" className="bg-white/20 backdrop-blur-sm rounded-full p-3 hover:bg-white/30">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </Button>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                    {video.duration}s
                  </div>
                </>
              ) : video.status === "generating" ? (
                <div className="w-full h-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-accent animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              ) : video.status === "failed" ? (
                <div className="w-full h-full flex items-center justify-center text-red-400">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>
            <CardContent className="p-4">
              <p className="text-sm text-slate-300 line-clamp-2 mb-2" data-testid={`text-prompt-${video.id}`}>
                {video.prompt}
              </p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span data-testid={`text-date-${video.id}`}>
                  {format(new Date(video.createdAt), 'MMM d, h:mm a')}
                </span>
                <div className="flex items-center space-x-1">
                  <span className={`px-2 py-1 rounded text-xs ${
                    video.status === "completed" ? "bg-green-900/20 text-green-400" :
                    video.status === "generating" ? "bg-yellow-900/20 text-yellow-400" :
                    video.status === "failed" ? "bg-red-900/20 text-red-400" :
                    "bg-slate-700 text-slate-400"
                  }`}>
                    {video.status}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
