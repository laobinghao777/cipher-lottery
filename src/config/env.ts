// Environment variable configuration

export const config = {
  // Contract address (force to use latest deployed address)
  contractAddress: '0x19418A256E5B64652AAFd7C759a2f8E903C25eeD',

  // Ticket price (wei)
  ticketPriceWei: import.meta.env.VITE_TICKET_PRICE_WEI || '10000000000000000',

  // Network configuration
  chainId: Number(import.meta.env.VITE_CHAIN_ID) || 11155111,
  chainName: import.meta.env.VITE_CHAIN_NAME || 'Sepolia',

  // FHE SDK version
  fheSdkVersion: import.meta.env.VITE_FHE_SDK_VERSION || '0.2.0',
} as const;

// Validate required environment variables
export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!config.contractAddress) {
    errors.push('Missing contract address configuration (VITE_CONTRACT_ADDRESS)');
  }

  if (!config.ticketPriceWei || config.ticketPriceWei === '0') {
    errors.push('Invalid ticket price configuration (VITE_TICKET_PRICE_WEI)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
