import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function Landing() {
  const [prompt, setPrompt] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { toast } = useToast();

  const checkPromptMutation = useMutation({
    mutationFn: async (promptText: string) => {
      return apiRequest("POST", "/api/check-prompt", { prompt: promptText });
    },
    onSuccess: () => {
      // Store prompt in session storage for after login
      sessionStorage.setItem("pendingPrompt", prompt);
      setShowAuthModal(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Invalid prompt",
        description: error.message || "Please enter a more detailed prompt",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      checkPromptMutation.mutate(prompt);
    }
  };

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Navigation */}
      <nav className="border-b border-dark-border bg-dark-surface">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">VideoAI</h1>
          <div className="flex items-center space-x-4">
            <Link href="/pricing">
              <Button variant="ghost" className="text-slate-300 hover:text-white">
                Pricing
              </Button>
            </Link>
            <Button onClick={handleLogin} className="bg-primary hover:bg-primary/90 text-white">
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl text-center">
          <h2 className="text-5xl font-bold text-white mb-6">
            Create Amazing Videos with AI
          </h2>
          <p className="text-xl text-slate-300 mb-12 max-w-3xl mx-auto">
            Transform your text descriptions into stunning, realistic videos powered by advanced AI technology. 
            From cinematic scenes to creative concepts, bring your imagination to life.
          </p>

          {/* Main Prompt Input */}
          <Card className="bg-dark-surface border-dark-border p-8 max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Input
                  type="text"
                  placeholder="Describe the video scene you want to create..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full text-lg py-6 bg-dark-bg border-dark-border text-white placeholder-slate-400"
                  data-testid="input-landing-prompt"
                />
              </div>
              <Button 
                type="submit" 
                size="lg"
                className="w-full bg-accent hover:bg-accent/90 text-white font-semibold"
                disabled={checkPromptMutation.isPending}
                data-testid="button-get-started"
              >
                {checkPromptMutation.isPending ? "Checking..." : "Get Started for Free"}
              </Button>
            </form>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-dark-surface">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-white text-center mb-12">
            Why Choose VideoAI?
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-dark-bg border-dark-border p-6">
              <div className="text-4xl mb-4">🎬</div>
              <h4 className="text-xl font-semibold text-white mb-2">High-Quality Videos</h4>
              <p className="text-slate-300">
                Generate professional-grade videos with realistic movements and scenes
              </p>
            </Card>
            <Card className="bg-dark-bg border-dark-border p-6">
              <div className="text-4xl mb-4">⚡</div>
              <h4 className="text-xl font-semibold text-white mb-2">Fast Generation</h4>
              <p className="text-slate-300">
                Get your videos in minutes, not hours. Our AI works quickly to bring your ideas to life
              </p>
            </Card>
            <Card className="bg-dark-bg border-dark-border p-6">
              <div className="text-4xl mb-4">🎨</div>
              <h4 className="text-xl font-semibold text-white mb-2">Creative Freedom</h4>
              <p className="text-slate-300">
                From realistic scenes to fantastical concepts, create any video you can imagine
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Examples Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-white text-center mb-12">
            Example Prompts
          </h3>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              "Futuristic tech workspace with holographic AI interfaces launching in September - Replit Agent 3 revolutionizing coding",
              "Two dolphins jumping out of crystal clear ocean water",
              "A family of elephants drinking at a watering hole in the African savanna",
              "A red panda climbing bamboo trees in a peaceful forest",
              "Arctic foxes playing in fresh snow under the northern lights",
              "A hummingbird hovering near colorful tropical flowers",
            ].map((example, index) => (
              <Card 
                key={index} 
                className="bg-dark-surface border-dark-border p-4 cursor-pointer hover:border-accent transition-colors"
                onClick={() => setPrompt(example)}
                data-testid={`example-prompt-${index}`}
              >
                <p className="text-slate-300">{example}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Auth Modal */}
      <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
        <DialogContent className="bg-dark-surface border-dark-border">
          <DialogHeader>
            <DialogTitle className="text-white">Sign Up to Continue</DialogTitle>
            <DialogDescription className="text-slate-300">
              Create a free account to start generating amazing videos with AI.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Button 
              onClick={handleLogin}
              className="w-full bg-primary hover:bg-primary/90 text-white"
              data-testid="button-login-modal"
            >
              Sign Up / Log In for Free
            </Button>
            <p className="text-sm text-slate-400 text-center">
              No credit card required. Start with 1 free video generation.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}