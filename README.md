# Campus Reward System (CRS)

**Team:** Blockbusters  
**Submitted to:** Sreeman Sir

A college ERC-20 reward token prototype built with **Solidity**, **OpenZeppelin Contracts**, **Hardhat**, **ethers.js**, and a responsive plain **HTML/CSS/JS** frontend (no backend, no build step).

---

## Tech Stack

- **Node.js**: `22.x`
- **Solidity**: `0.8.20`
- **Hardhat**: `2.26.3`
- **OpenZeppelin Contracts**: `5.2.0` (`@openzeppelin/contracts`)
- **ethers.js**: `6.13.5`
- **Frontend**: Plain HTML5, CSS3, Vanilla JS + MetaMask (and read-only `JsonRpcProvider` for view-only students)

---

## Project Structure

```text
.
├── contracts/
│   └── CampusRewardToken.sol     # Standard ERC-20 ("Campus Reward System", CRS, 18 dec, 1,000,000 fixed supply)
├── scripts/
│   ├── deploy.js                 # Deploys token, logs gas/fee, updates frontend/config.js by chainId
│   └── fund.js                   # Local chain (31337) only: funds 10 test ETH via hardhat_setBalance
├── test/
│   └── CampusRewardToken.test.js # 9 automated Hardhat tests (metadata, transfer, approve/transferFrom, reverts, role flows)
├── frontend/
│   ├── index.html                # Responsive app shell (Login, Admin, Teacher, Student, Profile views)
│   ├── styles.css                # Violet/indigo academic theme, custom dropdowns, floating toasts, milestone cards
│   ├── app.js                    # Auth, role router, MetaMask lifecycle, read-only RPC, auto local gas helper, JSON backup
│   └── config.js                 # Auto-generated config keyed by chainId (31337 / 11155111)
├── Campus_Reward_System_Project_Report.pdf # Complete 19-page academic project report
├── hardhat.config.js             # Solidity 0.8.20 + localhost & Sepolia network config
├── .env.example                  # Template for SEPOLIA_RPC_URL & PRIVATE_KEY (never commit .env)
└── .gitignore
```

---

## Active Features (Current Version)

### 1. Smart Contract (`contracts/CampusRewardToken.sol`)
- Inherits OpenZeppelin `ERC20` with name **`Campus Reward System`**, symbol **`CRS`**, and **`18` decimals**.
- Mints fixed supply `INITIAL_SUPPLY = 1_000_000 * 10 ** 18` once in the constructor to the deployer (Admin).
- No external `mint`, `burn`, `payable`, or `Ownable` functions.
- Active local deployment (`frontend/config.js`):
  - **Network:** Hardhat Localhost (`Chain ID 31337`)
  - **Contract Address:** `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`
  - **Admin (Deployer):** `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`

### 2. Three Active Roles
- **Admin (Deployer — MetaMask):**
  - **Admin overview**: Live supply, treasury balance, searchable registered wallets directory with live CRS balances, copy-icon buttons, and validated **Backup JSON / Restore JSON**.
  - **Pending requests**: Approve, reject, or re-approve Teacher access requests.
  - **Send / check token**: Check any wallet balance + equal-height **Send to Student** and **Send to Teacher** cards (with `100 / 250 / 500 CRS` quick presets).
- **Teacher (Approved Staff — MetaMask or Name + Address):**
  - **Teacher overview**: Summary KPIs, **Create New Group** form (`Event`, `Academic`, `Volunteering`, `Mentoring`, `Class`) with inline student addition, and **Existing Groups** table (clickable group name shows all members, live count, Distribute, and Remove).
  - **Send / check token**: Check balances and send CRS rewards directly to students.
- **Student (View-Only — Username + Wallet Address, no MetaMask needed):**
  - **Student overview**: Live CRS balance, earned points from Admin/Teachers, and 3-column **50 / 100 / 250 CRS** achievement milestone progress cards.
  - **Group / batch**: View groups joined.
  - **History**: On-chain transfer history loaded via read-only `JsonRpcProvider`.
  - When `STUDENT_TRANSFER_ENABLED = false`, student transfer/approve controls stay hidden and blocked.
- **Profile Dropdown (Top-Right Avatar):** Contains user name, role badge, copyable address, **My Profile**, **Switch account** (staff), and **Sign out**.

> **Note on Coordinator Feature:** The smart contract natively supports ERC-20 `approve` / `transferFrom` (covered by the automated tests), while the Coordinator UI (`Coordinator limit` & `Give points`) is currently turned off via `COORDINATOR_FEATURE_ENABLED = false` in `frontend/app.js` to keep the interface simple. Change it to `true` anytime to re-enable it.

### 3. Safety & Developer Experience
- **Auto Local Gas Helper (`ensureLocalTestEth`)**: Strictly on local chain `31337`, reads the sender's ETH balance directly from Hardhat RPC and tops up `10 test ETH` via `hardhat_setBalance` if below `0.05 ETH` (bypasses stale MetaMask `0 ETH` cache).
- **Pre-Transaction Guards**: Unsupported network warning + **Switch network**, stale contract bytecode check (`getCode`), duplicate-click lock, and clear messages for MetaMask errors (`4001`, `4100`, `-32002`, and nonce mismatch).
- **Floating Notifications**: 2-second auto-dismiss toasts (click anywhere to close) that do not shift page layout.

---

## How to Run Locally (Windows PowerShell)

### 1. Install dependencies
```powershell
npm install
```

### 2. Compile & run automated tests (9 / 9 passing)
```powershell
npx hardhat compile
npx hardhat test
```

### 3. Start the app (open 3 separate PowerShell terminals)

**Terminal 1 — Start local blockchain** *(keep open)*:
```powershell
npx hardhat node
```

**Terminal 2 — Deploy CRS smart contract**:
```powershell
npx hardhat run scripts/deploy.js --network localhost
```

**Terminal 3 — Start frontend website**:
```powershell
npx http-server frontend -p 3000 -c-1
```

Open **`http://localhost:3000`** in your browser.

---

## MetaMask Setup (First Time)

1. **Add Hardhat Local network** in MetaMask:
   - **Network Name:** `Hardhat Local`
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `31337`
   - **Currency Symbol:** `ETH`
2. **Import Admin Account:** Copy **Account #0's private key** printed by `npx hardhat node` and import it into MetaMask.
3. *(Optional)* **Import CRS Token** so MetaMask displays **`CRS`** instead of `Unknown`:
   - Go to **Tokens → Import tokens** and paste the address from `frontend/config.js` (currently `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`).
4. *(Optional)* **Manually fund test ETH on local chain `31337`:**
   ```powershell
   $env:FUND_ADDRESSES="0xYOUR_WALLET_ADDRESS"
   npx hardhat run scripts/fund.js --network localhost
   ```

---

## Troubleshooting

- **"MetaMask nonce is out of sync" / Transaction rejected after restarting Hardhat:**
  - Open MetaMask → **Settings → Developer tools** (or **Advanced** / **Transactions**) → **Clear activity tab data** (or switch network to Ethereum and back to **Hardhat Local**).
- **"Stale contract detected":**
  - Re-run `npx hardhat run scripts/deploy.js --network localhost` and hard-refresh the browser (`Ctrl + F5`).
- **Port `3000` already in use:**
  - Start the frontend on another port, e.g., `npx http-server frontend -p 3001 -c-1`, and open `http://localhost:3001`.

---

## Sepolia Deployment & Static Hosting

1. Copy `.env.example` to `.env` and fill in your `SEPOLIA_RPC_URL` / `RPC_URL` and test `PRIVATE_KEY` (never commit `.env`).
2. Deploy:
   ```powershell
   npx hardhat run scripts/deploy.js --network sepolia
   ```
3. Host `frontend/` on **Vercel** (Root Directory: `frontend`, no build command needed).

---

## Prototype Limitations

- **Browser-Local Metadata:** Usernames, teacher requests, and groups are stored in `localStorage` per browser origin. Use **Backup JSON / Restore JSON** on **Admin overview** to transfer data between devices.
- **UI-Only Role Checks:** `CampusRewardToken.sol` is a standard ERC-20 without on-chain role modifiers. Production deployments should add on-chain `AccessControl` and a backend (see `Campus_Reward_System_Project_Report.pdf`).
- **Privacy & Scope:** Never store real names, passwords, emails, or enrollment numbers. CRS is a test/academic token with no monetary value.
