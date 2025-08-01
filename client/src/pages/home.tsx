import { VideoGenerator } from "@/components/video-generator";
import { VideoPlayer } from "@/components/video-player";
import { RecentGenerations } from "@/components/recent-generations";
import { CostDashboard } from "@/components/cost-dashboard";
import { useState, useEffect } from "react";
import { type VideoGeneration, type User } from "@shared/schema";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [currentVideo, setCurrentVideo] = useState<VideoGeneration | null>(null);
  const [initialPrompt, setInitialPrompt] = useState<string>("");
  const { user } = useAuth() as { user: User | null; isLoading: boolean; isAuthenticated: boolean };

  useEffect(() => {
    // Check for pending prompt from landing page
    const pendingPrompt = sessionStorage.getItem("pendingPrompt");
    if (pendingPrompt) {
      setInitialPrompt(pendingPrompt);
      sessionStorage.removeItem("pendingPrompt");
    }
  }, []);

  return (
    <div className="min-h-screen bg-dark-bg text-slate-50">
      {/* Header */}
      <header className="border-b border-dark-border bg-dark-surface/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h6l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM5 8a1 1 0 011-1h1a1 1 0 110 2H6a1 1 0 01-1-1zm6 0a1 1 0 011-1h3a1 1 0 110 2h-3a1 1 0 01-1-1z"/>
                </svg>
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                AnimalAI
              </h1>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/history" className="text-slate-300 hover:text-white transition-colors">
                History
              </Link>
              <Link href="/pricing" className="text-slate-300 hover:text-white transition-colors">
                Pricing
              </Link>
              <a href="#costs" className="text-slate-300 hover:text-white transition-colors">Costs</a>
              {user && (
                <span className="text-slate-300">Hi, {user.firstName || user.email || 'User'}</span>
              )}
              <Button 
                onClick={() => window.location.href = "/api/logout"}
                className="bg-gradient-to-r from-primary to-secondary px-4 py-2 text-white font-medium hover:shadow-lg transition-all"
                variant="default"
              >
                Log Out
              </Button>
            </nav>
            <button className="md:hidden" data-testid="mobile-menu-toggle">
              <svg className="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">Create Amazing AI Videos</h2>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Generate realistic fake animal videos using AI. Simply describe what you want to see and watch your imagination come to life.
          </p>
        </div>

        {/* Main Generation Interface */}
        <div className="grid gap-8 lg:grid-cols-2">
          <VideoGenerator onVideoGenerated={setCurrentVideo} initialPrompt={initialPrompt} />
          <VideoPlayer video={currentVideo} onRegenerate={() => {
            if (currentVideo) {
              // Trigger regeneration with same prompt
              setCurrentVideo(null);
            }
          }} />
        </div>

        {/* Recent Generations */}
        <RecentGenerations onVideoSelect={setCurrentVideo} />

        {/* API Cost Dashboard */}
        <section id="costs" className="mt-16">
          <h3 className="text-2xl font-semibold mb-6 flex items-center text-white">
            <svg className="w-6 h-6 text-accent mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
            API Usage & Costs
          </h3>
          <CostDashboard />
        </section>
      </main>
      {/* Footer */}
      <footer className="border-t border-dark-border mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-6 h-6 bg-gradient-to-r from-primary to-secondary rounded flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h6l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"/>
                </svg>
              </div>
              <span className="font-semibold">AnimalAI</span>
            </div>
            <div className="flex space-x-6 text-sm text-slate-400">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Support</a>
              <a href="#" className="hover:text-white transition-colors">API</a>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-dark-border text-center text-sm text-slate-400">
            <p>&copy; 2024 AnimalAI. Powered by Google Veo3 AI.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
