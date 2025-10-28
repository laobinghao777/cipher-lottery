// Explicitly load from contracts/.env to avoid process working directory differences
require("dotenv").config({ path: __dirname + "/.env" });
require("hardhat-deploy");
require("@nomicfoundation/hardhat-ethers");
require("@fhevm/hardhat-plugin");

/** @type {import('hardhat/config').HardhatUserConfig} */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
    },
  },
  namedAccounts: {
    deployer: { default: 0 },
  },
  networks: {
    hardhat: {},
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "",
      chainId: 11155111,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
};


