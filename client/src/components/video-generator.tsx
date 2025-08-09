import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertVideoGenerationSchema, type VideoGeneration } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { GenerationProgress } from "./generation-progress";
import { useState, useEffect } from "react";

const formSchema = insertVideoGenerationSchema.omit({ userId: true }).extend({
  prompt: z.string().min(10, "Prompt must be at least 10 characters long"),
});

interface VideoGeneratorProps {
  onVideoGenerated: (video: VideoGeneration) => void;
  initialPrompt?: string;
}

export function VideoGenerator({ onVideoGenerated, initialPrompt }: VideoGeneratorProps) {
  const { toast } = useToast();
  const [generatingVideoId, setGeneratingVideoId] = useState<string | null>(null);
  const [enhancingPrompt, setEnhancingPrompt] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: initialPrompt || "",
      duration: 5,
      style: "realistic",
    },
  });

  useEffect(() => {
    if (initialPrompt) {
      form.setValue("prompt", initialPrompt);
    }
  }, [initialPrompt, form]);

  const generateVideoMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const response = await apiRequest("POST", "/api/video-generations", data);
      return response.json();
    },
    onSuccess: (video: VideoGeneration) => {
      setGeneratingVideoId(video.id);
      toast({
        title: "Video generation started",
        description: "Your video is being generated. This may take a few minutes.",
      });
    },
    onError: (error) => {
      toast({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "Failed to start video generation",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    generateVideoMutation.mutate(data);
  };

  const handleVideoComplete = (video: VideoGeneration) => {
    setGeneratingVideoId(null);
    onVideoGenerated(video);
    toast({
      title: "Video generated successfully!",
      description: "Your video is ready to watch.",
    });
  };

  const handleVideoError = (error: string) => {
    setGeneratingVideoId(null);
    toast({
      title: "Generation failed",
      description: error,
      variant: "destructive",
    });
  };

  const handleEnhancePrompt = async (currentPrompt: string, onChange: (value: string) => void) => {
    if (!currentPrompt?.trim()) {
      toast({
        title: "Enter a prompt first",
        description: "Please enter a basic prompt before enhancing it with AI.",
        variant: "destructive",
      });
      return;
    }

    setEnhancingPrompt(true);
    try {
      const response = await apiRequest("POST", "/api/enhance-prompt", {
        prompt: currentPrompt,
        duration: form.getValues("duration"),
        style: form.getValues("style"),
      });
      
      const result = await response.json();
      
      if (result.enhancedPrompt && result.enhancedPrompt !== currentPrompt) {
        onChange(result.enhancedPrompt);
        toast({
          title: "Prompt enhanced!",
          description: "Your prompt has been improved with AI suggestions.",
        });
      } else if (result.originalPrompt) {
        // Enhancement failed but we got the original back
        toast({
          title: "Enhancement unavailable",
          description: "AI enhancement is temporarily unavailable. Your original prompt is ready to use.",
          variant: "default",
        });
      } else {
        throw new Error("No enhanced prompt received");
      }
    } catch (error) {
      console.error("Prompt enhancement error:", error);
      toast({
        title: "Enhancement failed",
        description: "AI enhancement is temporarily unavailable. Your current prompt will work fine as-is.",
        variant: "destructive",
      });
    } finally {
      setEnhancingPrompt(false);
    }
  };

  return (
    <Card className="bg-dark-surface border-dark-border">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold flex items-center text-white">
          <svg className="w-6 h-6 text-primary mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 9.172V5L8 4z" />
          </svg>
          Generate Video
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="prompt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">Describe your video</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={4}
                      className="bg-dark-bg border-dark-border text-white placeholder-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                      placeholder="Dynamic tech announcement video - Replit Agent 3 AI launch September 2025, viral social media style..."
                      data-testid="input-prompt"
                      maxLength={undefined}
                    />
                  </FormControl>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      Be descriptive for better results. Mention lighting, movement, and style.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={enhancingPrompt || !field.value?.trim()}
                      onClick={() => handleEnhancePrompt(field.value, field.onChange)}
                      className="text-xs border-primary text-primary hover:bg-primary hover:text-white"
                      data-testid="button-enhance-prompt"
                    >
                      {enhancingPrompt ? (
                        <>
                          <svg className="w-3 h-3 mr-1 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          Enhancing...
                        </>
                      ) : (
                        <>
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                          Modify prompt with AI
                        </>
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Duration</FormLabel>
                    <Select
                      value={field.value?.toString() || "5"}
                      onValueChange={(value) => field.onChange(parseInt(value))}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-dark-bg border-dark-border text-white focus:ring-2 focus:ring-primary" data-testid="select-duration">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-dark-bg border-dark-border">
                        <SelectItem value="3" className="text-white hover:bg-slate-700">3 seconds</SelectItem>
                        <SelectItem value="5" className="text-white hover:bg-slate-700">5 seconds</SelectItem>
                        <SelectItem value="8" className="text-white hover:bg-slate-700">8 seconds</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-amber-400 mt-1">
                      Note: Video duration is currently limited to 8 seconds by Veo3 AI
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="style"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Style</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="bg-dark-bg border-dark-border text-white focus:ring-2 focus:ring-primary" data-testid="select-style">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-dark-bg border-dark-border">
                        <SelectItem value="realistic" className="text-white hover:bg-slate-700">Realistic</SelectItem>
                        <SelectItem value="artistic" className="text-white hover:bg-slate-700">Artistic</SelectItem>
                        <SelectItem value="cartoon" className="text-white hover:bg-slate-700">Cartoon</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              disabled={generateVideoMutation.isPending || !!generatingVideoId}
              className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary-dark hover:to-primary text-white font-semibold py-4 px-6 transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg"
              data-testid="button-generate"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
              {generateVideoMutation.isPending || generatingVideoId ? "Generating..." : "Generate Video"}
            </Button>
          </form>
        </Form>

        {generatingVideoId && (
          <GenerationProgress
            videoId={generatingVideoId}
            onComplete={handleVideoComplete}
            onError={handleVideoError}
          />
        )}
      </CardContent>
    </Card>
  );
}
