import { Card } from "@/components/ui/card";
import { loadFHE } from "@/lib/fhe";
import { getContract } from "@/lib/contract";
import { ethers } from "ethers";
import { Trophy, Users, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useWallet } from "@/hooks/useWallet";
import { config } from "@/config/env";

const PoolDisplay = () => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  const [poolEth, setPoolEth] = useState<string>("—");
  const [betsCount, setBetsCount] = useState<number>(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [roundEndTime, setRoundEndTime] = useState<number>(0);
  const [resolved, setResolved] = useState<boolean>(false);
  const { signer, isConnected, address } = useWallet();

  // Get round end time
  useEffect(() => {
    const contractAddr = '0x19418A256E5B64652AAFd7C759a2f8E903C25eeD'; // Force use of new address
    if (!contractAddr || !signer) return;

    const fetchRoundInfo = async () => {
      try {
        const contract = getContract(contractAddr, signer);
        const endTime = await contract.roundEndTime();
        setRoundEndTime(Number(endTime));

        const count = await contract.getBetsCount();
        setBetsCount(Number(count));

        const ok = await contract.isResolved();
        setResolved(Boolean(ok));
      } catch (error) {
        console.error("Failed to fetch round info:", error);
      }
    };

    fetchRoundInfo();
  }, [signer]);

  // Countdown timer
  useEffect(() => {
    if (roundEndTime === 0) return;

    const updateCountdown = () => {
      const now = Math.floor(Date.now() / 1000);
      const diff = roundEndTime - now;

      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;

      setTimeLeft({ hours, minutes, seconds });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [roundEndTime]);

  // Fetch prize pool
  useEffect(() => {
    const contractAddr = '0x19418A256E5B64652AAFd7C759a2f8E903C25eeD'; // Force use of new address
    if (!contractAddr || !signer || !address) return;

    const fetchPool = async () => {
      try {
        const provider = signer.provider;
        if (!provider) return;

        const code = await provider.getCode(contractAddr);
        if (!code || code === "0x") {
          console.error("Contract address has no bytecode, skipping pool request");
          return;
        }

        const contract = getContract(contractAddr, signer);

        // If no bets currently, don't request authorization, just display 0
        const count: bigint = await contract.getBetsCount();
        if (count === 0n) {
          setBetsCount(0);
          setPoolEth("0");
          return;
        }

        const tx = await contract.requestPoolInfo();
        const receipt = await tx.wait();

        const event = receipt?.logs
          .map((log: ethers.Log) => {
            try {
              return contract.interface.parseLog({
                topics: [...log.topics],
                data: log.data
              });
            } catch {
              return null;
            }
          })
          .find((e: ethers.LogDescription | null) => e && e.name === "PoolInfoDisclosed");

        if (!event) return;
        const handle = event.args.poolHandle.toString();

        const fhe = await loadFHE();
        const map = await fhe.publicDecrypt([handle]);
        const valWei = map[handle];

        if (valWei !== undefined && valWei !== null) {
          try {
            setPoolEth(ethers.formatEther(valWei.toString()));
          } catch {
            setPoolEth(String(valWei));
          }
        }
      } catch (error) {
        console.error("Failed to fetch prize pool:", error);
      }
    };

    fetchPool();
  }, [signer, address]);

  return (
    <section className="py-20 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl mb-4">
              <span className="gradient-text">Current Prize Pool</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Jackpot */}
            <Card className="glass-card p-8 md:col-span-2 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
              <div className="relative">
                <Trophy className="w-8 h-8 text-primary mb-4" />
                <div className="text-sm text-muted-foreground mb-2">Total Prize Pool</div>
                <div className="text-5xl font-bold gradient-text mb-2">
                  {poolEth} ETH
                </div>
                <div className="text-sm text-muted-foreground">
                  ≈ $284,324 USD
                </div>
              </div>
            </Card>

            {/* Participants */}
            <Card className="glass-card p-8">
              <Users className="w-8 h-8 text-accent mb-4" />
              <div className="text-sm text-muted-foreground mb-2">Participants</div>
              <div className="text-4xl font-bold mb-2">{betsCount}</div>
              <div className="text-sm text-accent">This Round</div>
            </Card>
          </div>

          {/* Countdown + Draw */}
          <Card className="glass-card p-8 mt-6">
            <div className="flex items-center justify-between flex-wrap gap-6">
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-primary" />
                <span className="text-lg">Time Until Draw</span>
              </div>

              <div className="flex gap-4">
                <div className="text-center">
                  <div className="text-4xl font-bold font-mono gradient-text">
                    {timeLeft.hours.toString().padStart(2, '0')}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Hours</div>
                </div>
                <div className="text-4xl font-bold">:</div>
                <div className="text-center">
                  <div className="text-4xl font-bold font-mono gradient-text">
                    {timeLeft.minutes.toString().padStart(2, '0')}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Minutes</div>
                </div>
                <div className="text-4xl font-bold">:</div>
                <div className="text-center">
                  <div className="text-4xl font-bold font-mono gradient-text">
                    {timeLeft.seconds.toString().padStart(2, '0')}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Seconds</div>
                </div>
              </div>
              <button
                className="px-4 py-2 rounded bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
                disabled={!isConnected || isDrawing || resolved || betsCount === 0 || timeLeft.hours + timeLeft.minutes + timeLeft.seconds > 0}
                onClick={async () => {
                  const contractAddr = '0x19418A256E5B64652AAFd7C759a2f8E903C25eeD'; // Force use of new address
                  if (!signer || !contractAddr) return;

                  setIsDrawing(true);
                  try {
                    const contract = getContract(contractAddr, signer);
                    // Validation: at least one bet
                    const count: bigint = await contract.getBetsCount();
                    if (count === 0n) {
                      toast.error("No bets placed, cannot draw");
                      return;
                    }
                    // Validation: round has ended
                    const end: bigint = await contract.roundEndTime();
                    const latest = await signer.provider?.getBlock("latest");
                    const now = BigInt(latest?.timestamp ?? Math.floor(Date.now() / 1000));
                    if (now < end) {
                      toast.error("Round not ended yet, cannot draw");
                      return;
                    }
                    // Validation: not already drawn
                    const isOk = await contract.isResolved();
                    if (isOk) {
                      toast.error("This round has already been drawn");
                      return;
                    }
                    const tx = await contract.requestDraw();
                    toast.info("Draw request submitted, awaiting confirmation...");
                    await tx.wait();
                    toast.success("Draw request initiated");
                  } catch (error: unknown) {
                    console.error(error);
                    const err = error as { code?: string; message?: string };
                    if (err.code === 'ACTION_REJECTED') {
                      toast.error("User cancelled transaction");
                    } else {
                      toast.error(err.message || "Draw failed");
                    }
                  } finally {
                    setIsDrawing(false);
                  }
                }}
              >
                {isDrawing ? "Processing..." : "Initiate Draw"}
              </button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default PoolDisplay;
