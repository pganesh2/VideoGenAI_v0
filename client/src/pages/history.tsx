import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Film, Calendar } from "lucide-react";
import type { VideoGeneration } from "@shared/schema";

export function History() {
  const { data: generations, isLoading } = useQuery<VideoGeneration[]>({
    queryKey: ["/api/user/video-generations"],
  });

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-white mb-8">My Video History</h1>
        <div className="grid gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="bg-dark-surface border-dark-border">
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                  <div className="h-20 bg-slate-700 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const hasGenerations = generations && generations.length > 0;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">My Video History</h1>
        <div className="text-sm text-slate-400">
          {hasGenerations ? `${generations.length} videos generated` : ""}
        </div>
      </div>

      {!hasGenerations ? (
        <Card className="bg-dark-surface border-dark-border">
          <CardContent className="p-12 text-center">
            <Film className="w-16 h-16 text-slate-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No videos yet</h3>
            <p className="text-slate-400">
              Start creating amazing animal videos to see them here
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {generations.map((generation) => (
            <Card 
              key={generation.id} 
              className="bg-dark-surface border-dark-border hover:border-accent/50 transition-colors"
              data-testid={`history-video-${generation.id}`}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-white mb-2 line-clamp-2">
                      {generation.prompt}
                    </CardTitle>
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(generation.createdAt), "MMM d, yyyy")}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {generation.duration}s
                      </span>
                    </div>
                  </div>
                  <Badge 
                    variant={
                      generation.status === "completed" ? "default" :
                      generation.status === "failed" ? "destructive" :
                      generation.status === "generating" ? "secondary" :
                      "outline"
                    }
                    className={
                      generation.status === "completed" ? "bg-success text-white" :
                      generation.status === "generating" ? "bg-primary text-white" :
                      ""
                    }
                    data-testid={`status-${generation.id}`}
                  >
                    {generation.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {generation.status === "completed" && generation.videoUrl ? (
                  <div className="aspect-video rounded-lg overflow-hidden bg-black">
                    <video
                      src={generation.videoUrl}
                      controls
                      className="w-full h-full object-contain"
                      data-testid={`video-player-${generation.id}`}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : generation.status === "generating" ? (
                  <div className="aspect-video rounded-lg bg-dark-bg flex items-center justify-center">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-slate-400">Generating your video...</p>
                    </div>
                  </div>
                ) : generation.status === "failed" ? (
                  <div className="p-4 bg-red-900/20 rounded-lg border border-red-900/50">
                    <p className="text-red-400 text-sm">
                      {generation.errorMessage || "Failed to generate video. Please try again."}
                    </p>
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-xs">
                    Style: {generation.style}
                  </Badge>
                  {generation.veoTaskId && (
                    <Badge variant="outline" className="text-xs">
                      Task ID: {generation.veoTaskId.slice(0, 8)}...
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}