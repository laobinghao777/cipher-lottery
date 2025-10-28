import { Card } from "@/components/ui/card";
import { Award, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useWallet } from "@/hooks/useWallet";
import { getContract } from "@/lib/contract";
import { config } from "@/config/env";
import { ethers } from "ethers";

interface Winner {
  address: string;
  amount: string;
  winnerIndex: number;
  txHash: string;
}

const RecentWinners = () => {
  const [winners, setWinners] = useState<Winner[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { signer } = useWallet();

  useEffect(() => {
    if (!config.contractAddress || !signer) return;

    const fetchWinners = async () => {
      setIsLoading(true);
      try {
        const contract = getContract(config.contractAddress, signer);

        // Query WinnerSelected events
        const filter = contract.filters.WinnerSelected();
        const events = await contract.queryFilter(filter, -10000); // Last 10000 blocks

        const winnersData: Winner[] = events.slice(-4).map((event) => ({
          address: event.args.winner,
          amount: ethers.formatEther(event.args.payoutAmount),
          winnerIndex: Number(event.args.winnerIndex),
          txHash: event.transactionHash,
        })).reverse();

        setWinners(winnersData);
      } catch (error) {
        console.error("Failed to fetch winner records:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWinners();
  }, [signer]);

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl mb-4">
              <span className="gradient-text">Recent Winners</span>
            </h2>
            <p className="text-muted-foreground">
              All winning records are verifiable on-chain
            </p>
          </div>

          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                Loading winner records...
              </div>
            ) : winners.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No winner records yet
              </div>
            ) : (
              winners.map((winner, index) => (
                <Card key={winner.txHash || index} className="glass-card p-6 hover:border-primary/50 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                        <Award className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="font-mono text-sm text-muted-foreground mb-1">
                          #{winner.winnerIndex}
                        </div>
                        <div className="font-mono text-lg">{formatAddress(winner.address)}</div>
                      </div>
                    </div>

                    <div className="flex flex-col md:items-end gap-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-accent" />
                        <span className="text-xl font-bold gradient-text">
                          {winner.amount} ETH
                        </span>
                      </div>
                      <a
                        href={`https://sepolia.etherscan.io/tx/${winner.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-sm text-primary hover:text-accent transition-colors"
                      >
                        View Transaction →
                      </a>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RecentWinners;
