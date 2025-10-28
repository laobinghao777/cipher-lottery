import { Button } from "@/components/ui/button";
import { useWallet } from "@/hooks/useWallet";
import { Wallet } from "lucide-react";

const WalletButton = () => {
  const { address, isConnected, isConnecting, connect, disconnect } = useWallet();

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (isConnected && address) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={disconnect}
        className="gap-2"
      >
        <Wallet className="w-4 h-4" />
        {formatAddress(address)}
      </Button>
    );
  }

  return (
    <Button
      variant="default"
      size="sm"
      onClick={connect}
      disabled={isConnecting}
      className="gap-2"
    >
      <Wallet className="w-4 h-4" />
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </Button>
  );
};

export default WalletButton;
