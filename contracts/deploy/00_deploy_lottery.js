module.exports = async function ({ deployments, getNamedAccounts }) {
  const { deploy } = deployments;
  const { deployer } = await getNamedAccounts();

  const roundDurationSeconds = process.env.ROUND_DURATION || 3600; // Default 1 hour
  const ticketPriceWei = process.env.TICKET_PRICE_WEI || "10000000000000000"; // Default 0.01 ETH

  await deploy("EncryptedLottery", {
    from: deployer,
    args: [roundDurationSeconds, ticketPriceWei],
    log: true,
    waitConfirmations: 1,
  });
};

module.exports.tags = ["EncryptedLottery"];


