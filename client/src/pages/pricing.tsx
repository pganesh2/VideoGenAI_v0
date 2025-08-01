import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const tiers = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for trying out AnimalAI",
    features: [
      "1 video generation",
      "Up to 10 seconds duration",
      "Standard quality",
      "Basic support",
    ],
    buttonText: "Get Started",
    buttonVariant: "outline" as const,
  },
  {
    name: "Premium",
    price: "$10",
    description: "Great for content creators",
    features: [
      "5 video generations",
      "Up to 20 seconds duration",
      "High quality output",
      "Priority support",
      "Advanced editing options",
    ],
    buttonText: "Upgrade to Premium",
    buttonVariant: "default" as const,
    popular: true,
  },
  {
    name: "Pro",
    price: "$20",
    description: "For professional use",
    features: [
      "15 video generations",
      "Up to 30 seconds duration",
      "Ultra HD quality",
      "24/7 premium support",
      "Advanced editing options",
      "Commercial usage rights",
    ],
    buttonText: "Go Pro",
    buttonVariant: "default" as const,
  },
];

export function Pricing() {
  const { isAuthenticated } = useAuth();

  const handleSelectPlan = (tierName: string) => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
    } else {
      // TODO: Implement payment flow
      console.log("Selected plan:", tierName);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Navigation */}
      <nav className="border-b border-dark-border bg-dark-surface">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <h1 className="text-2xl font-bold text-white cursor-pointer">AnimalAI</h1>
          </Link>
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" className="text-slate-300 hover:text-white">
                Home
              </Button>
            </Link>
            {!isAuthenticated && (
              <Button 
                onClick={() => window.location.href = "/api/login"} 
                className="bg-primary hover:bg-primary/90 text-white"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Pricing Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              Choose Your Plan
            </h2>
            <p className="text-xl text-slate-300">
              Start creating amazing animal videos today
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {tiers.map((tier) => (
              <Card 
                key={tier.name}
                className={`bg-dark-surface border-dark-border relative ${
                  tier.popular ? 'ring-2 ring-accent' : ''
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-accent text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardHeader className="text-center pt-8">
                  <CardTitle className="text-2xl font-bold text-white">{tier.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-white">{tier.price}</span>
                    <span className="text-slate-400">/month</span>
                  </div>
                  <CardDescription className="text-slate-300 mt-2">
                    {tier.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {tier.features.map((feature, index) => (
                      <li key={index} className="flex items-start" data-testid={`feature-${tier.name.toLowerCase()}-${index}`}>
                        <Check className="h-5 w-5 text-accent mr-2 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={() => handleSelectPlan(tier.name)}
                    variant={tier.buttonVariant}
                    className={`w-full ${
                      tier.buttonVariant === 'default' 
                        ? 'bg-accent hover:bg-accent/90 text-white' 
                        : 'border-dark-border text-white hover:bg-dark-bg'
                    }`}
                    data-testid={`button-select-${tier.name.toLowerCase()}`}
                  >
                    {tier.buttonText}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-16 text-center">
            <p className="text-slate-400 mb-4">
              All plans include access to our AI video generation platform
            </p>
            <p className="text-sm text-slate-500">
              Prices are in USD. Cancel anytime. No hidden fees.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4 bg-dark-surface">
        <div className="container mx-auto max-w-4xl">
          <h3 className="text-3xl font-bold text-white text-center mb-12">
            Frequently Asked Questions
          </h3>
          <div className="space-y-6">
            <Card className="bg-dark-bg border-dark-border">
              <CardHeader>
                <CardTitle className="text-white">What happens when I reach my video limit?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">
                  Once you reach your monthly video limit, you'll need to upgrade to a higher tier or wait for your limit to reset at the beginning of the next billing cycle.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-dark-bg border-dark-border">
              <CardHeader>
                <CardTitle className="text-white">Can I change my plan anytime?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">
                  Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate any differences.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-dark-bg border-dark-border">
              <CardHeader>
                <CardTitle className="text-white">What video formats are supported?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">
                  All videos are generated in high-quality MP4 format, compatible with all major platforms and devices.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}