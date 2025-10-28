import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Shield, Coins } from "lucide-react";
import { toast } from "sonner";
import { loadFHE } from "@/lib/fhe";
import { getContract } from "@/lib/contract";
import { useWallet } from "@/hooks/useWallet";
import { config } from "@/config/env";
import { ethers } from "ethers";

const BettingCard = () => {
  const [numbers, setNumbers] = useState<string[]>(["", "", "", "", "", ""]);
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { address, signer, isConnected, connect } = useWallet();

  const handleNumberChange = (index: number, value: string) => {
    if (value.length <= 2 && /^\d*$/.test(value)) {
      const newNumbers = [...numbers];
      newNumbers[index] = value;
      setNumbers(newNumbers);
    }
  };

  const handleSubmit = async () => {
    // Verify wallet connection
    if (!isConnected || !signer || !address) {
      toast.error("Please connect wallet first");
      connect();
      return;
    }

    // Verify contract address
    const contractAddr = '0x19418A256E5B64652AAFd7C759a2f8E903C25eeD'; // Force use of new address
    console.log('BettingCard using contract address:', contractAddr);
    if (!contractAddr) {
      toast.error("Contract address not configured, please check environment variables");
      return;
    }

    // Validate input
    if (numbers.some(n => !n) || !amount) {
      toast.error("Please fill in all fields");
      return;
    }

    // Validate number range
    const invalidNumbers = numbers.filter(n => {
      const num = parseInt(n);
      return num < 1 || num > 49;
    });
    if (invalidNumbers.length > 0) {
      toast.error("Numbers must be between 1-49");
      return;
    }

    setIsSubmitting(true);

    try {
      // Verify contract address has bytecode
      const provider = signer.provider;
      if (!provider) {
        toast.error("Cannot get Provider, please reconnect wallet");
        return;
      }

      const code = await provider.getCode(contractAddr);
      if (!code || code === "0x") {
        toast.error("Contract address has no bytecode, please check network and address configuration");
        return;
      }

      const contract = getContract(contractAddr, signer);

      // Get ticket price, fallback to local config if failed
      let ticketPrice: bigint;
      try {
        ticketPrice = await contract.ticketPriceWei();
      } catch {
        toast.warning("Failed to read ticket price, using local config fallback");
        ticketPrice = BigInt(config.ticketPriceWei);
      }

      const fhe = await loadFHE();
      const ci = await fhe.createEncryptedInput(contractAddr, address);

      // Encrypt amount (ETH -> convert to wei, pass as bigint)
      const wei = ethers.parseEther(amount);
      ci.add64(wei);
      const { handles, inputProof } = await ci.encrypt();

      // Pass numbers as bytes
      const numbersBytes = new TextEncoder().encode(numbers.join(","));

      // Verify parameters before submitting transaction
      console.log('Submission parameters:', {
        numbersBytes: numbersBytes.length,
        handle: handles[0],
        inputProofLength: inputProof.length,
        ticketPrice: ticketPrice.toString()
      });

      // Try to estimate gas first
      try {
        const gasEstimate = await contract.placeBet.estimateGas(numbersBytes, handles[0], inputProof, {
          value: ticketPrice
        });
        console.log('Gas estimation succeeded:', gasEstimate.toString());
      } catch (gasError) {
        console.error('Gas estimation failed:', gasError);
        throw new Error(`Gas estimation failed: ${gasError.message || gasError}`);
      }

      const tx = await contract.placeBet(numbersBytes, handles[0], inputProof, {
        value: ticketPrice,
        gasLimit: 2000000 // Set higher gas limit
      });

      toast.info("Transaction submitted, awaiting confirmation...");
      await tx.wait();

      toast.success("Bet encrypted and submitted!");

      // Clear form
      setNumbers(["", "", "", "", "", ""]);
      setAmount("");
    } catch (error: unknown) {
      console.error(error);
      const err = error as { code?: string; message?: string; reason?: string };

      if (err.code === 'ACTION_REJECTED') {
        toast.error("User cancelled transaction");
      } else if (err.reason) {
        toast.error(`Transaction failed: ${err.reason}`);
      } else {
        toast.error(err.message || "Submission failed");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="betting-section" className="py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-4xl md:text-5xl mb-4">
              <span className="gradient-text">Place Your Bet</span>
            </h2>
            <p className="text-muted-foreground">
              Choose your lucky numbers, all data will be encrypted via FHE
            </p>
          </div>

          <Card className="glass-card p-8">
            <div className="space-y-6">
              {/* Number Selection */}
              <div>
                <Label className="text-base mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  Select Numbers (1-49)
                </Label>
                <div className="grid grid-cols-6 gap-3">
                  {numbers.map((num, idx) => (
                    <Input
                      key={idx}
                      type="text"
                      inputMode="numeric"
                      value={num}
                      onChange={(e) => handleNumberChange(idx, e.target.value)}
                      placeholder="00"
                      className="text-center text-lg font-mono bg-secondary/50 border-border"
                      maxLength={2}
                    />
                  ))}
                </div>
              </div>

              {/* Amount Input */}
              <div>
                <Label className="text-base mb-4 flex items-center gap-2">
                  <Coins className="w-4 h-4 text-accent" />
                  Bet Amount (ETH)
                </Label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.01"
                  step="0.01"
                  min="0.01"
                  className="text-lg font-mono bg-secondary/50 border-border"
                />
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                variant="hero"
                size="lg"
                className="w-full gap-2"
                disabled={isSubmitting || !isConnected}
              >
                <Shield className="w-5 h-5" />
                {isSubmitting ? "Submitting..." : isConnected ? "Encrypt and Submit Bet" : "Please Connect Wallet"}
              </Button>

              <div className="text-sm text-muted-foreground text-center">
                <Shield className="w-4 h-4 inline mr-1" />
                Your bet will be protected by Fully Homomorphic Encryption, kept completely private until draw
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default BettingCard;
