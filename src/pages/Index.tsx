import Hero from "@/components/Hero";
import PoolDisplay from "@/components/PoolDisplay";
import BettingCard from "@/components/BettingCard";
import HowItWorks from "@/components/HowItWorks";
import RecentWinners from "@/components/RecentWinners";
import WalletButton from "@/components/WalletButton";

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* Header with Wallet */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold gradient-text">Encrypted Lottery</div>
          <WalletButton />
        </div>
      </header>

      {/* Add padding for fixed header */}
      <div className="pt-20">
        <Hero />
        <PoolDisplay />
        <BettingCard />
        <HowItWorks />
        <RecentWinners />

        {/* Footer */}
        <footer className="border-t border-border py-12">
          <div className="container mx-auto px-4 text-center">
            <div className="mb-4">
              <span className="text-2xl font-bold gradient-text">Encrypted Lottery</span>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Decentralized Lottery System Based on Fully Homomorphic Encryption
            </p>
            <div className="flex justify-center gap-6 text-sm text-muted-foreground">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                Discord
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                Twitter
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Index;
