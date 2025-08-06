import { Switch, Route } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Landing } from "@/pages/landing";
import Home from "@/pages/home";
import { History } from "@/pages/history";
import { Pricing } from "@/pages/pricing";
import NotFound from "@/pages/not-found";

function App() {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/pricing" component={Pricing} />
      
      {/* Authenticated routes */}
      {isAuthenticated ? (
        <>
          <Route path="/" component={Home} />
          <Route path="/history" component={History} />
          <Route component={NotFound} />
        </>
      ) : (
        <>
          <Route path="/" component={Landing} />
          <Route component={Landing} />
        </>
      )}
    </Switch>
  );
}

export default App;
