# Campus Reward System (CRS)

A college ERC-20 reward token prototype built with Solidity, OpenZeppelin Contracts, Hardhat, `ethers.js`, and a responsive plain HTML/CSS/JS frontend (no backend).

## Tech Stack (Exact Versions)

- **Node.js**: `22.x` (`.nvmrc` and `package.json` `engines`)
- **Solidity**: `0.8.20` (`hardhat.config.js`)
- **Hardhat**: `2.26.3`
- **OpenZeppelin Contracts**: `5.2.0` (`@openzeppelin/contracts`)
- **ethers.js**: `6.13.5`
- **Frontend**: Plain HTML/CSS/JS + MetaMask (and read-only `JsonRpcProvider` for view-only students)

## Project Structure

```text
.
├── contracts/
│   └── CampusRewardToken.sol     # ERC-20 token ("Campus Reward System", CRS, 18 decimals, 1,000,000 fixed supply)
├── test/
│   └── CampusRewardToken.test.js # 9 Hardhat tests (metadata, transfer, approve, transferFrom, reverts, A/B/C & role flows)
├── scripts/
│   ├── deploy.js                 # Deploys token, prints deployment metrics, updates frontend/config.js by chainId
│   └── fund.js                   # Local chain (31337) only: sets 10 test ETH via hardhat_setBalance for FUND_ADDRESSES
├── frontend/
│   ├── index.html                # Login-first responsive UI with desktop sidebar & mobile bottom nav
│   ├── styles.css                # Bright academic theme with indigo/violet accents & fixed sidebar/header
│   ├── app.js                    # Wallet/auth, role routing, dashboards, category rewards, coordinator limit, history
│   └── config.js                 # Chain-keyed CRS_CONFIG (31337/Sepolia), STUDENT_TRANSFER_ENABLED, teachers & demoWallets
├── hardhat.config.js             # Solidity 0.8.20 + Sepolia network config (reads .env)
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── .nvmrc
```

## What Is Implemented

### 1. Smart Contract (`contracts/CampusRewardToken.sol`)
- Inherits OpenZeppelin `ERC20` with name `"Campus Reward System"`, symbol `"CRS"`, and `18` decimals.
- Mints `INITIAL_SUPPLY = 1_000_000 * 10 ** 18` once in `constructor()` to `msg.sender`.
- No external `mint`, `burn`, `payable`, or `Ownable` functions.

### 2. Automated Tests (`test/CampusRewardToken.test.js`)
Verified with `npx hardhat test` (**9 passing**):
- Metadata (`name`, `symbol`, `decimals`) and initial supply minted to deployer
- `transfer`, `approve`, and `transferFrom`
- Reverts on insufficient balance, exceeded allowance, and zero-address receiver
- Allowance revocation (`approve(spender, 0)`)
- Full A → B → C acceptance flow (100 transfer, 50 approve, 30 `transferFrom`, 21 & 31 reverts, revoke)
- Admin → Teacher (`500`) → Coordinator (`100`) → Student (`10`) flow + insufficient balance revert

### 3. Deployment & Local Funding Scripts
- `scripts/deploy.js`: Deploys `CampusRewardToken`, logs contract address, chain ID, tx hash, block number, gas estimate, gas used, and actual fee, and writes `CRS_CONFIG[chainId]` (preserving `teachers`, `demoWallets`, and `STUDENT_TRANSFER_ENABLED`) to `frontend/config.js`.
- `scripts/fund.js`: Local chain (`31337`) only. Uses `hardhat_setBalance` to fund comma-separated addresses in `FUND_ADDRESSES` with `10` test ETH (or `FUND_AMOUNT`):
  ```powershell
  $env:FUND_ADDRESSES="0x23EEb479B6bE2adDCcdAa5D171e8d7435b21e052"; npx hardhat run scripts/fund.js --network localhost
  ```

### 4. Login-First Frontend (`frontend/`)
- **Login Screen**: Shown first with **Student login** (pick a saved nickname or register a new nickname generating a view-only address via `ethers.Wallet.createRandom().address`—private key never stored; optional MetaMask link) and **Staff login (MetaMask)**.
- **Three Roles Only**:
  - **Admin** (deployer address in `config.js`): Dashboard (total supply, own balance, activity history with tx hash & status), Admin dashboard (approve/reject Teacher requests, registered users with live CRS balances, send CRS to approved Teachers, JSON export/import), Issue reward, Wallet balance, Coordinator limit.
  - **Teacher** (approved via Admin): Dashboard (own balance), Groups (create Class/Event groups, add approved students, flag one MetaMask-connected student as group coordinator, view student balance & earned points + `50/100/250 CRS` milestones), Issue reward (**Volunteering** `10`, **Academic** `20`, **Mentoring** `15` editable defaults, Preview → Confirm/Cancel, session-only category receipt), Coordinator limit (set, automatic remaining limit check, remove limit).
  - **Student**: Profile (nickname, address + Copy button), Balance, Earned points (counted from Admin or configured `teachers` in `config.js`), `50/100/250 CRS` milestones, Transfer history (loaded via read-only `JsonRpcProvider` without MetaMask), and **Exit profile** / **Logout**. When `STUDENT_TRANSFER_ENABLED = false`, free send and approve controls are hidden and blocked before MetaMask opens.
  - **Coordinator Group Flag**: A MetaMask-connected student flagged as coordinator on a group sees one extra page (**Give points**) to send CRS to students in that group via `transferFrom` from the Teacher's balance within their remaining limit.
- **Wallet & Network Safety**:
  - `wallet_requestPermissions` + `eth_requestAccounts` on Connect; `accountsChanged` logs out automatically.
  - Unsupported network detection with **Switch network** (`wallet_switchEthereumChain` + `wallet_addEthereumChain` for `31337`) and disabled write actions.
  - Stale contract check (`getCode === "0x"`), pre-MetaMask ETH gas & CRS balance checks, duplicate-submit locking, and clear error messages.

## New-PC Setup & Running Locally

1. **Install dependencies** (Node.js `22.x`):
   ```powershell
   npm ci
   ```
2. **Compile & run tests**:
   ```powershell
   npx hardhat compile
   npx hardhat test
   ```
3. **Start local node (Terminal 1)**:
   ```powershell
   npx hardhat node
   ```
4. **Deploy contract (Terminal 2)**:
   ```powershell
   npx hardhat run scripts/deploy.js --network localhost
   ```
5. **Serve the frontend (Terminal 2)**:
   ```powershell
   npx serve frontend
   ```
6. **MetaMask setup**: Connect to `Hardhat Local` (`http://127.0.0.1:8545`, Chain ID `31337`), import Account #0 (`0xf39F...2266`) for Admin, and import the `CRS` token address from `frontend/config.js`.

## Sepolia Deployment & Vercel Hosting

1. Copy `.env.example` to `.env` and set `RPC_URL` and `PRIVATE_KEY` (dedicated test wallet; never commit `.env`).
2. Deploy to Sepolia:
   ```powershell
   npx hardhat run scripts/deploy.js --network sepolia
   ```
3. Host `frontend/` on Vercel (Root Directory: `frontend`, static site with no build command).

## Prototype Limitations

- **UI-Only Roles & Student Blocking**: Roles (`Admin`, `Teacher`, `Student`), group memberships, and student transfer blocking (`STUDENT_TRANSFER_ENABLED = false`) are enforced in the frontend only. `CampusRewardToken.sol` is a standard ERC-20 contract without on-chain role restrictions.
- **Browser-Local Storage**: Role registrations and groups are stored in `localStorage` (keyed by `chainId` and `contractAddress`), so they live in one browser unless moved via **Export JSON** / **Import JSON**.
- **Privacy**: Only use pseudonymous nicknames—never store real names or enrollment numbers.
