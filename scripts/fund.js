const hre = require("hardhat");
const { ethers } = require("ethers");

async function main() {
  const provider = new ethers.BrowserProvider(hre.network.provider);
  const network = await provider.getNetwork();

  if (network.chainId !== 31337n) {
    throw new Error(
      `scripts/fund.js is for local chain (31337) only. Current chainId: ${network.chainId.toString()}`
    );
  }

  const rawAddresses = process.env.FUND_ADDRESSES || "";
  const targets = rawAddresses
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (targets.length === 0) {
    throw new Error(
      "Set FUND_ADDRESSES with comma-separated addresses, e.g. $env:FUND_ADDRESSES='0x...'"
    );
  }

  const amountEth = process.env.FUND_AMOUNT || "10";
  const amountWei = ethers.parseEther(amountEth);
  const hexBalance = ethers.toQuantity(amountWei);

  console.log(`Setting balance to ${amountEth} test ETH on local chain 31337...`);

  for (const addr of targets) {
    if (!ethers.isAddress(addr)) {
      console.warn(`Skipping invalid address: ${addr}`);
      continue;
    }
    await hre.network.provider.send("hardhat_setBalance", [addr, hexBalance]);
    const bal = await provider.getBalance(addr);
    console.log(`Funded ${addr} | Balance: ${ethers.formatEther(bal)} ETH`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
