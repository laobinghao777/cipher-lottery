import { Card } from "@/components/ui/card";
import { Lock, Shuffle, Eye, Award } from "lucide-react";

const steps = [
  {
    icon: Lock,
    title: "Encrypted Betting",
    description: "Using Fully Homomorphic Encryption (FHE) technology, your numbers and amounts are encrypted upon submission, with only ciphertext stored on-chain."
  },
  {
    icon: Shuffle,
    title: "Ciphertext Computation",
    description: "Smart contracts verify bets and generate random numbers without decryption, with all computations performed in encrypted state."
  },
  {
    icon: Eye,
    title: "Public Draw",
    description: "After draw time, the key reveals winning numbers and all bet records are decrypted publicly, ensuring transparency and fairness."
  },
  {
    icon: Award,
    title: "Automatic Distribution",
    description: "Smart contracts automatically verify winning conditions, with prizes transferred directly to winning wallets, fully verifiable on blockchain."
  }
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl mb-4">
            <span className="gradient-text">How It Works</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            On-chain lottery system based on Fully Homomorphic Encryption, ensuring fairness and privacy
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card key={index} className="glass-card p-6 relative group hover:scale-105 transition-transform">
                <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary border-2 border-primary">
                  {index + 1}
                </div>
                
                <div className="mt-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  
                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Tech Stack */}
        <div className="mt-20 max-w-4xl mx-auto">
          <Card className="glass-card p-8">
            <h3 className="text-2xl font-bold mb-6 text-center">Technical Architecture</h3>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-primary font-mono font-bold mb-2">FHE</div>
                <div className="text-sm text-muted-foreground">Fully Homomorphic Encryption</div>
              </div>
              <div>
                <div className="text-accent font-mono font-bold mb-2">VRF</div>
                <div className="text-sm text-muted-foreground">Verifiable Random Function</div>
              </div>
              <div>
                <div className="text-primary font-mono font-bold mb-2">ZK-SNARKs</div>
                <div className="text-sm text-muted-foreground">Zero-Knowledge Proofs</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
