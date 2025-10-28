// Simple FHE SDK loading and encrypted input helper
// Usage:
//   const fhe = await loadFHE();
//   const enc = await fhe.createEncryptedInput(contract, user);
//   enc.add64(amount);
//   const { handles, inputProof } = await enc.encrypt();

export interface EncryptedInput {
  add64: (value: string | number) => EncryptedInput;
  encrypt: () => Promise<{ handles: string[]; inputProof: Uint8Array }>; // SDK returns bytes
}

export interface FheInstance {
  createEncryptedInput: (contractAddress: string, userAddress: string) => EncryptedInput;
  publicDecrypt: (handles: string[]) => Promise<Record<string, string>>;
}

let fheInstance: FheInstance | null = null;

export async function loadFHE(): Promise<FheInstance> {
  if (fheInstance) return fheInstance;
  if (typeof window === 'undefined' || !('ethereum' in window)) {
    throw new Error('Ethereum provider not found');
  }
  // Dynamically import from CDN and initialize
  // @ts-expect-error - Dynamic import from CDN without types
  const sdk: any = await import('https://cdn.zama.ai/relayer-sdk-js/0.2.0/relayer-sdk-js.js');
  const { initSDK, createInstance, SepoliaConfig } = sdk;
  await initSDK();
  const config = { ...SepoliaConfig, network: (window as any).ethereum };
  fheInstance = await createInstance(config);
  if (!fheInstance) throw new Error('FHE SDK initialization failed');
  return fheInstance;
}


