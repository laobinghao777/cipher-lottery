import { Button } from "@/components/ui/button";
import { Lock, Zap } from "lucide-react";
import heroImage from "@/assets/hero-lottery.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Encrypted Lottery Network"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 animate-float">
          <Lock className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Fully Homomorphic Encryption</span>
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl mb-6 tracking-tight">
          <span className="gradient-text">Encrypted Lottery</span>
          <br />
          <span className="text-foreground">On-Chain</span>
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-12">
          Bets and numbers are fully encrypted, automatically revealed after draw. Completely transparent, absolutely fair.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            size="lg"
            variant="hero"
            className="gap-2 animate-glow"
            onClick={() => {
              const bettingSection = document.getElementById('betting-section');
              bettingSection?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <Zap className="w-5 h-5" />
            Participate Now
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => {
              const howItWorksSection = document.getElementById('how-it-works');
              howItWorksSection?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            How It Works
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 max-w-4xl mx-auto">
          <div className="glass-card p-6 rounded-xl">
            <div className="text-3xl font-bold gradient-text mb-2">256-bit</div>
            <div className="text-sm text-muted-foreground">Encryption Strength</div>
          </div>
          <div className="glass-card p-6 rounded-xl">
            <div className="text-3xl font-bold gradient-text mb-2">100%</div>
            <div className="text-sm text-muted-foreground">On-Chain Verification</div>
          </div>
          <div className="glass-card p-6 rounded-xl">
            <div className="text-3xl font-bold gradient-text mb-2">Zero-Knowledge</div>
            <div className="text-sm text-muted-foreground">Privacy Protection</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
