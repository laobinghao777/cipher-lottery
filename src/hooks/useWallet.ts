import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { toast } from 'sonner';
import { config } from '@/config/env';

interface WalletState {
  address: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  chainId: number | null;
  isConnected: boolean;
  isConnecting: boolean;
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    provider: null,
    signer: null,
    chainId: null,
    isConnected: false,
    isConnecting: false,
  });

  const isMetaMaskInstalled = useCallback(() => {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
  }, []);

  const ensureTargetNetwork = useCallback(async (provider: ethers.BrowserProvider) => {
    const network = await provider.getNetwork();
    const currentChainId = Number(network.chainId);
    if (currentChainId === config.chainId) return provider;

    toast.warning(`Please switch to ${config.chainName} network`);
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${config.chainId.toString(16)}` }],
      });
    } catch (switchError: unknown) {
      const error = switchError as { code?: number };
      if (error.code === 4902) {
        toast.error(`Please add ${config.chainName} network in MetaMask`);
      } else {
        throw switchError;
      }
    }

    // After switching completes, re-instantiate provider and return
    const refreshed = new ethers.BrowserProvider(window.ethereum);
    return refreshed;
  }, []);

  const connect = useCallback(async () => {
    if (!isMetaMaskInstalled()) {
      toast.error('Please install MetaMask wallet first');
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    setState((prev) => ({ ...prev, isConnecting: true }));

    try {
      let provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      if (accounts.length === 0) throw new Error('No accounts found');

      // Ensure switch to target network and refresh provider
      provider = await ensureTargetNetwork(provider);

      // Re-fetch signer / address / network
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      setState({ address, provider, signer, chainId, isConnected: true, isConnecting: false });
      toast.success('Wallet connected successfully');
    } catch (error: unknown) {
      console.error('Wallet connection failed:', error);
      const err = error as { code?: number; message?: string };
      if (err.code === 4001) {
        toast.error('User rejected wallet connection');
      } else {
        toast.error(err.message || 'Wallet connection failed');
      }
      setState((prev) => ({ ...prev, isConnecting: false }));
    }
  }, [isMetaMaskInstalled, ensureTargetNetwork]);

  const disconnect = useCallback(() => {
    setState({ address: null, provider: null, signer: null, chainId: null, isConnected: false, isConnecting: false });
    toast.info('Wallet disconnected');
  }, []);

  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else if (state.isConnected) {
        connect();
      }
    };

    const handleChainChanged = () => {
      // Force refresh after network switch to avoid provider state desync
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [isMetaMaskInstalled, disconnect, connect, state.isConnected]);

  useEffect(() => {
    if (!isMetaMaskInstalled()) return;
    const autoConnect = async () => {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send('eth_accounts', []);
        if (accounts.length > 0) {
          await connect();
        }
      } catch (error) {
        console.error('Auto-connect failed:', error);
      }
    };
    autoConnect();
  }, [isMetaMaskInstalled]);

  return { ...state, connect, disconnect, isMetaMaskInstalled: isMetaMaskInstalled() };
}
