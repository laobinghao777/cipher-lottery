# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/bf5af0b3-c258-4a0e-b0d2-99df8a95f7e9

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/bf5af0b3-c258-4a0e-b0d2-99df8a95f7e9) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/bf5af0b3-c258-4a0e-b0d2-99df8a95f7e9) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

## Contract and Frontend Integration (FHE)

1) Contract Project (contracts/)
- Node: Recommended Node 18 LTS (Hardhat does not support 23.x)
- Install dependencies: In the `contracts/` directory
```bash
npm i
```
- Compile
```bash
npx hardhat compile
```
- Deploy (requires `SEPOLIA_RPC_URL` and `PRIVATE_KEY` environment variables)
```bash
npx hardhat deploy --network sepolia
```

2) Frontend Integration
- Set contract address in browser console (or inject in code):
```js
window.__ENCRYPTED_LOTTERY_ADDR__ = "0x...";
```
- Betting flow (`BettingCard.tsx` already integrated):
  - Use `loadFHE()` to load SDK
  - `createEncryptedInput(contract, user) → add64(wei) → encrypt()`
  - Call contract `placeBet(numbersBytes, handle, inputProof)`
- Query prize pool: `PoolDisplay` calls `requestPoolInfo()` to get handle, frontend uses `publicDecrypt([handle])` to decrypt

3) Important Notes
- Contract uses `FHE.fromExternal(externalEuint64, proof)` to verify external ciphertext
- If using Gateway callback decryption, wait for callback event before reading plaintext
- For development/testing, use networks that support fhEVM

### Environment Variables
Configure in `contracts/.env` (create manually):
```
SEPOLIA_RPC_URL=...
PRIVATE_KEY=0x...
ROUND_DURATION=3600
TICKET_PRICE_WEI=10000000000000000
```

### Drawing and Payout
- After deployment, users must pay a fixed ticket price (`ticketPriceWei`) to place bets.
- After expiration:
  - Call `requestRevealTotal()` to decrypt total prize pool plaintext (for demonstration purposes).
  - Call `requestDraw()` to trigger random winner index decryption. After `drawCallback` executes, the contract balance will be paid out to the winner and a `WinnerSelected` event will be emitted.

### Frontend Integration Supplement
- Add a draw button in the UI (can directly call `requestDraw()`), and listen for `WinnerSelected` event for notifications.
- `PoolDisplay` can convert `publicDecrypt` result to ETH: render after `ethers.formatEther(value)`.
