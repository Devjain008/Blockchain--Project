const assert = require("node:assert/strict");
const hre = require("hardhat");
const { ethers } = require("ethers");

describe("CampusRewardToken", function () {
  const DECIMALS = 18n;
  const INITIAL_SUPPLY = ethers.parseUnits("1000000", 18);

  let provider;
  let accountA;
  let accountB;
  let accountC;
  let token;

  async function deployToken() {
    provider = new ethers.BrowserProvider(hre.network.provider);
    accountA = await provider.getSigner(0);
    accountB = await provider.getSigner(1);
    accountC = await provider.getSigner(2);

    const artifact = await hre.artifacts.readArtifact("CampusRewardToken");
    const factory = new ethers.ContractFactory(
      artifact.abi,
      artifact.bytecode,
      accountA
    );
    const deployed = await factory.deploy();
    await deployed.waitForDeployment();
    return deployed;
  }

  async function assertState(expectedA, expectedB, expectedC, expectedAllowanceAB) {
    const [balA, balB, balC, allowAB] = await Promise.all([
      token.balanceOf(accountA.address),
      token.balanceOf(accountB.address),
      token.balanceOf(accountC.address),
      token.allowance(accountA.address, accountB.address),
    ]);

    assert.equal(balA, expectedA);
    assert.equal(balB, expectedB);
    assert.equal(balC, expectedC);
    assert.equal(allowAB, expectedAllowanceAB);
  }

  beforeEach(async function () {
    token = await deployToken();
  });

  it("sets correct metadata and mints initial supply to deployer", async function () {
    assert.equal(await token.name(), "Campus Reward System");
    assert.equal(await token.symbol(), "CRS");
    assert.equal(await token.decimals(), DECIMALS);
    assert.equal(await token.totalSupply(), INITIAL_SUPPLY);
    assert.equal(await token.balanceOf(accountA.address), INITIAL_SUPPLY);
  });

  it("transfers tokens and updates balances", async function () {
    const amount = ethers.parseUnits("250", 18);
    await (await token.transfer(accountB.address, amount)).wait();

    assert.equal(
      await token.balanceOf(accountA.address),
      INITIAL_SUPPLY - amount
    );
    assert.equal(await token.balanceOf(accountB.address), amount);
  });

  it("approves allowance and allows transferFrom within allowance", async function () {
    const approveAmount = ethers.parseUnits("100", 18);
    const spendAmount = ethers.parseUnits("40", 18);

    await (await token.approve(accountB.address, approveAmount)).wait();
    assert.equal(
      await token.allowance(accountA.address, accountB.address),
      approveAmount
    );

    await (
      await token
        .connect(accountB)
        .transferFrom(accountA.address, accountC.address, spendAmount)
    ).wait();

    assert.equal(
      await token.balanceOf(accountA.address),
      INITIAL_SUPPLY - spendAmount
    );
    assert.equal(await token.balanceOf(accountC.address), spendAmount);
    assert.equal(
      await token.allowance(accountA.address, accountB.address),
      approveAmount - spendAmount
    );
  });

  it("reverts on insufficient balance", async function () {
    const sendAmount = ethers.parseUnits("1", 18);
    await assert.rejects(
      async () => {
        await token.connect(accountB).transfer(accountC.address, sendAmount);
      },
      /ERC20InsufficientBalance|reverted/
    );
  });

  it("reverts when transferFrom exceeds allowance", async function () {
    const approveAmount = ethers.parseUnits("10", 18);
    const overAmount = ethers.parseUnits("11", 18);

    await (await token.approve(accountB.address, approveAmount)).wait();

    await assert.rejects(
      async () => {
        await token
          .connect(accountB)
          .transferFrom(accountA.address, accountC.address, overAmount);
      },
      /ERC20InsufficientAllowance|reverted/
    );
  });

  it("revokes allowance when set to zero", async function () {
    const approveAmount = ethers.parseUnits("50", 18);
    await (await token.approve(accountB.address, approveAmount)).wait();
    assert.equal(
      await token.allowance(accountA.address, accountB.address),
      approveAmount
    );

    await (await token.approve(accountB.address, 0n)).wait();
    assert.equal(await token.allowance(accountA.address, accountB.address), 0n);

    await assert.rejects(
      async () => {
        await token
          .connect(accountB)
          .transferFrom(accountA.address, accountC.address, 1n);
      },
      /ERC20InsufficientAllowance|reverted/
    );
  });

  it("reverts when transferring to the zero address", async function () {
    const amount = ethers.parseUnits("10", 18);

    await assert.rejects(
      async () => {
        await token.transfer(ethers.ZeroAddress, amount);
      },
      /ERC20InvalidReceiver|reverted/
    );

    await (await token.approve(accountB.address, amount)).wait();
    await assert.rejects(
      async () => {
        await token
          .connect(accountB)
          .transferFrom(accountA.address, ethers.ZeroAddress, amount);
      },
      /ERC20InvalidReceiver|reverted/
    );
  });

  it("executes full A, B, C flow and verifies balances and allowance after each step", async function () {
    const t100 = ethers.parseUnits("100", 18);
    const t50 = ethers.parseUnits("50", 18);
    const t30 = ethers.parseUnits("30", 18);
    const t21 = ethers.parseUnits("21", 18);
    const t31 = ethers.parseUnits("31", 18);

    // Initial state
    await assertState(INITIAL_SUPPLY, 0n, 0n, 0n);

    // 1. A sends B 100
    await (await token.connect(accountA).transfer(accountB.address, t100)).wait();
    await assertState(INITIAL_SUPPLY - t100, t100, 0n, 0n);

    // 2. A approves B 50
    await (await token.connect(accountA).approve(accountB.address, t50)).wait();
    await assertState(INITIAL_SUPPLY - t100, t100, 0n, t50);

    // 3. B sends 30 from A to C
    await (
      await token
        .connect(accountB)
        .transferFrom(accountA.address, accountC.address, t30)
    ).wait();
    await assertState(INITIAL_SUPPLY - t100 - t30, t100, t30, t50 - t30);

    // 4. B trying 21 more fails (remaining allowance is 20)
    await assert.rejects(
      async () => {
        await token
          .connect(accountB)
          .transferFrom(accountA.address, accountC.address, t21);
      },
      /ERC20InsufficientAllowance|reverted/
    );
    await assertState(INITIAL_SUPPLY - t100 - t30, t100, t30, t50 - t30);

    // 5. C trying to send 31 fails (balance is 30)
    await assert.rejects(
      async () => {
        await token.connect(accountC).transfer(accountA.address, t31);
      },
      /ERC20InsufficientBalance|reverted/
    );
    await assertState(INITIAL_SUPPLY - t100 - t30, t100, t30, t50 - t30);

    // 6. A revokes B's allowance
    await (await token.connect(accountA).approve(accountB.address, 0n)).wait();
    await assertState(INITIAL_SUPPLY - t100 - t30, t100, t30, 0n);

    // Confirm B can no longer spend from A after revocation
    await assert.rejects(
      async () => {
        await token
          .connect(accountB)
          .transferFrom(accountA.address, accountC.address, 1n);
      },
      /ERC20InsufficientAllowance|reverted/
    );
  });

  it("executes Admin -> Teacher (500) -> Coordinator (100) -> Student (10) flow and reverts on insufficient balance", async function () {
    const teacher = accountB;
    const coordinator = accountC;
    const student = await provider.getSigner(3);

    const t500 = ethers.parseUnits("500", 18);
    const t100 = ethers.parseUnits("100", 18);
    const t10 = ethers.parseUnits("10", 18);
    const t11 = ethers.parseUnits("11", 18);

    // Admin (accountA) gives Teacher 500
    await (await token.connect(accountA).transfer(teacher.address, t500)).wait();
    assert.equal(await token.balanceOf(teacher.address), t500);

    // Teacher gives Coordinator 100
    await (await token.connect(teacher).transfer(coordinator.address, t100)).wait();
    assert.equal(await token.balanceOf(teacher.address), t500 - t100);
    assert.equal(await token.balanceOf(coordinator.address), t100);

    // Coordinator gives Student 10
    await (await token.connect(coordinator).transfer(student.address, t10)).wait();
    assert.equal(await token.balanceOf(coordinator.address), t100 - t10);
    assert.equal(await token.balanceOf(student.address), t10);

    // Student with 10 CRS trying to send 11 CRS fails
    await assert.rejects(
      async () => {
        await token.connect(student).transfer(accountA.address, t11);
      },
      /ERC20InsufficientBalance|reverted/
    );
    assert.equal(await token.balanceOf(student.address), t10);
  });
});
