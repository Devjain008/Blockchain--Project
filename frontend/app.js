import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.5/dist/ethers.min.js";
import { CRS_CONFIG, STUDENT_TRANSFER_ENABLED } from "./config.js";

const SEPOLIA_CHAIN_ID = "11155111";
const SEPOLIA_EXPLORER_TX = "https://sepolia.etherscan.io/tx/";
// Set to true in the future to re-enable Coordinator limit & Give points UI
const COORDINATOR_FEATURE_ENABLED = false;

const VIEW_TITLES = {
  dashboard: "Achievement dashboard",
  issue: "Send / check token",
  balance: "Wallet balance",
  allowance: "Coordinator limit",
  roles: "Role access",
  admin: "Admin overview",
  requests: "Pending requests",
  teacher: "Teacher overview",
  coordinator: "Give points",
  student: "Student overview",
  "student-groups": "Group / batch",
  "student-history": "History",
};

const state = {
  provider: null,
  signer: null,
  account: null,
  chainId: null,
  contractAddress: null,
  deployerAddress: null,
  configuredTeachers: [],
  demoWallets: [],
  contract: null,
  decimals: 18,
  symbol: "CRS",
  ownBalanceRaw: 0n,
  isTxPending: false,
  isSupportedNetwork: false,
  viewOnlyStudent: null,
  activeView: "roles",
  hasAutoRouted: false,
  draftGroupStudents: [],
  selectedCategory: null,
  pendingPreview: null,
  milestones: {
    wallet: false,
    contract: false,
    reward: false,
    allowance: false,
  },
  listenersAttached: false,
};

const el = {
  appShell: document.getElementById("app-shell"),
  sidebar: document.getElementById("sidebar"),
  navItems: document.querySelectorAll(".nav-item"),
  views: document.querySelectorAll(".view-section"),
  pageHeading: document.getElementById("page-heading"),
  connectBtn: document.getElementById("connect-btn"),
  switchAccountBtn: document.getElementById("switch-account-btn"),
  topbarLogoutBtn: document.getElementById("topbar-logout-btn"),
  profileMenuWrap: document.getElementById("profile-menu-wrap"),
  profileMenuBtn: document.getElementById("profile-menu-btn"),
  profileDropdown: document.getElementById("profile-dropdown"),
  pmName: document.getElementById("pm-name"),
  pmRoleBadge: document.getElementById("pm-role-badge"),
  pmAddress: document.getElementById("pm-address"),
  pmCopyBtn: document.getElementById("pm-copy-btn"),
  pmMenuList: document.getElementById("pm-menu-list"),
  resetBtn: document.getElementById("reset-btn"),
  accountChip: document.getElementById("account-chip"),
  accountAddress: document.getElementById("account-address"),
  copyAddressBtn: document.getElementById("copy-address-btn"),
  networkDot: document.getElementById("network-dot"),
  networkLabel: document.getElementById("network-label"),
  networkSwitchRow: document.getElementById("network-switch-row"),
  targetChainSelect: document.getElementById("target-chain-select"),
  switchNetworkBtn: document.getElementById("switch-network-btn"),
  statusBanner: document.getElementById("status-banner"),
  tokenName: document.getElementById("token-name"),
  tokenSymbol: document.getElementById("token-symbol"),
  tokenSupply: document.getElementById("token-supply"),
  ownBalance: document.getElementById("own-balance"),
  walletOwnBalance: document.getElementById("wallet-own-balance"),
  walletUnit: document.getElementById("wallet-unit"),
  walletOwnAddress: document.getElementById("wallet-own-address"),
  milestoneProgress: document.getElementById("milestone-progress"),
  milestoneItems: document.querySelectorAll("#milestone-list .milestone-item"),
  dashboardSummaryGrid: document.getElementById("dashboard-summary-grid"),
  dashboardCategoryCard: document.getElementById("dashboard-category-card"),
  dashboardTiles: document.querySelectorAll(".dashboard-tile"),
  studentMilestoneBadges: document.querySelectorAll("#student-milestones-bar .badge"),
  activityList: document.getElementById("activity-list"),
  clearActivityBtn: document.getElementById("clear-activity-btn"),
  txActionBtns: document.querySelectorAll(".tx-action-btn"),
  issuePreviewBtn: document.getElementById("issue-preview-btn"),
  roleSubmitBtn: document.getElementById("role-submit-btn"),
  issueForm: document.getElementById("issue-form"),
  issueRecipient: document.getElementById("issue-recipient"),
  issueAmount: document.getElementById("issue-amount"),
  categoryTiles: document.querySelectorAll(".category-tile"),
  issuePreviewPanel: document.getElementById("issue-preview-panel"),
  previewCategoryBadge: document.getElementById("preview-category-badge"),
  previewRecipient: document.getElementById("preview-recipient"),
  previewAmount: document.getElementById("preview-amount"),
  issueConfirmBtn: document.getElementById("issue-confirm-btn"),
  issueCancelBtn: document.getElementById("issue-cancel-btn"),
  issueReceiptCard: document.getElementById("issue-receipt-card"),
  receiptCategoryBadge: document.getElementById("receipt-category-badge"),
  receiptDetails: document.getElementById("receipt-details"),
  lookupForm: document.getElementById("lookup-form"),
  lookupAddress: document.getElementById("lookup-address"),
  lookupResult: document.getElementById("lookup-result"),
  mentorSetCard: document.getElementById("mentor-set-card"),
  mentorSelect: document.getElementById("mentor-select"),
  mentorManualWrap: document.getElementById("mentor-manual-wrap"),
  approveForm: document.getElementById("approve-form"),
  mentorAddress: document.getElementById("mentor-address"),
  setRemainingLimit: document.getElementById("set-remaining-limit"),
  mentorAmount: document.getElementById("mentor-amount"),
  revokeBtn: document.getElementById("revoke-btn"),
  mentorSpendCard: document.getElementById("mentor-spend-card"),
  mentorConnectedNote: document.getElementById("mentor-connected-note"),
  transferFromForm: document.getElementById("transfer-from-form"),
  tfFromSelect: document.getElementById("tf-from-select"),
  tfFromManualWrap: document.getElementById("tf-from-manual-wrap"),
  tfFrom: document.getElementById("tf-from"),
  spendRemainingLimit: document.getElementById("spend-remaining-limit"),
  tfToSelect: document.getElementById("tf-to-select"),
  tfToManualWrap: document.getElementById("tf-to-manual-wrap"),
  tfTo: document.getElementById("tf-to"),
  tfAmount: document.getElementById("tf-amount"),
  navDashboard: document.getElementById("nav-dashboard"),
  navBalance: document.getElementById("nav-balance"),
  navRoles: document.getElementById("nav-roles"),
  navAdmin: document.getElementById("nav-admin"),
  navRequests: document.getElementById("nav-requests"),
  adminSendTeacherCard: document.getElementById("admin-send-teacher-card"),
  adminKpiPendingCard: document.getElementById("admin-kpi-pending-card"),
  navTeacher: document.getElementById("nav-teacher"),
  navCoordinator: document.getElementById("nav-coordinator"),
  navStudent: document.getElementById("nav-student"),
  navStudentGroups: document.getElementById("nav-student-groups"),
  navStudentHistory: document.getElementById("nav-student-history"),
  navIssue: document.querySelector('.nav-item[data-view="issue"]'),
  navAllowance: document.getElementById("nav-allowance"),
  roleChip: document.getElementById("role-chip"),
  roleStatusBadge: document.getElementById("role-status-badge"),
  roleWalletAddress: document.getElementById("role-wallet-address"),
  roleNicknameDisplay: document.getElementById("role-nickname-display"),
  roleEffectiveDisplay: document.getElementById("role-effective-display"),
  roleSignatureDisplay: document.getElementById("role-signature-display"),
  roleRequestCard: document.getElementById("role-request-card"),
  roleRequestForm: document.getElementById("role-request-form"),
  roleNickname: document.getElementById("role-nickname"),
  roleChoice: document.getElementById("role-choice"),
  adminPendingCount: document.getElementById("admin-pending-count"),
  adminPendingList: document.getElementById("admin-pending-list"),
  adminDirectoryList: document.getElementById("admin-directory-list"),
  adminTeacherSelect: document.getElementById("admin-teacher-select"),
  adminTeacherAmount: document.getElementById("admin-teacher-amount"),
  adminSendTeacherForm: document.getElementById("admin-send-teacher-form"),
  adminRefreshBalancesBtn: document.getElementById("admin-refresh-balances-btn"),
  adminStatSupply: document.getElementById("admin-stat-supply"),
  adminStatBalance: document.getElementById("admin-stat-balance"),
  adminStatWallets: document.getElementById("admin-stat-wallets"),
  adminStatPending: document.getElementById("admin-stat-pending"),
  adminSearchInput: document.getElementById("admin-search-input"),
  adminRoleFilter: document.getElementById("admin-role-filter"),
  teacherOwnBalance: document.getElementById("teacher-own-balance"),
  teacherGroupCount: document.getElementById("teacher-group-count"),
  teacherStudentCount: document.getElementById("teacher-student-count"),
  teacherRewardsCount: document.getElementById("teacher-rewards-count"),
  loginHero: document.getElementById("login-hero"),
  confirmModal: document.getElementById("confirm-modal"),
  confirmModalTitle: document.getElementById("confirm-modal-title"),
  confirmModalMessage: document.getElementById("confirm-modal-message"),
  confirmModalOk: document.getElementById("confirm-modal-ok"),
  confirmModalCancel: document.getElementById("confirm-modal-cancel"),
  teacherCreateGroupForm: document.getElementById("teacher-create-group-form"),
  groupNameInput: document.getElementById("group-name-input"),
  groupKindSelect: document.getElementById("group-kind-select"),
  teacherSendForm: document.getElementById("teacher-send-form"),
  teacherRecipientSelect: document.getElementById("teacher-recipient-select"),
  teacherSendAmount: document.getElementById("teacher-send-amount"),
  teacherRefreshBtn: document.getElementById("teacher-refresh-btn"),
  teacherGroupsList: document.getElementById("teacher-groups-list"),
  coordBalanceBadge: document.getElementById("coord-balance-badge"),
  coordGroupsList: document.getElementById("coord-groups-list"),
  coordSendCard: document.getElementById("coord-send-card"),
  coordSendForm: document.getElementById("coord-send-form"),
  coordGroupSelect: document.getElementById("coord-group-select"),
  coordStudentSelect: document.getElementById("coord-student-select"),
  coordAmountInput: document.getElementById("coord-amount-input"),
  studentOwnBalance: document.getElementById("student-own-balance"),
  studentUnit: document.getElementById("student-unit"),
  studentEarnedPoints: document.getElementById("student-earned-points"),
  studentReadonlyNotice: document.getElementById("student-readonly-notice"),
  studentGroupsList: document.getElementById("student-groups-list"),
  studentSendCard: document.getElementById("student-send-card"),
  studentSendForm: document.getElementById("student-send-form"),
  studentRecipientInput: document.getElementById("student-recipient-input"),
  studentAmountInput: document.getElementById("student-amount-input"),
  studentProfileBadge: document.getElementById("student-profile-badge"),
  studentNicknameDisplay: document.getElementById("student-nickname-display"),
  studentRefreshBtn: document.getElementById("student-refresh-btn"),
  studentExitBtn: document.getElementById("student-exit-btn"),
  studentAddressDisplay: document.getElementById("student-address-display"),
  studentCopyBtn: document.getElementById("student-copy-btn"),
  studentHistoryList: document.getElementById("student-history-list"),
  preloginChoices: document.getElementById("prelogin-choices"),
  authSplitShell: document.getElementById("auth-split-shell"),
  staffTeacherBtn: document.getElementById("staff-teacher-btn"),
  staffAdminBtn: document.getElementById("staff-admin-btn"),
  teacherGotoIssueBtn: document.getElementById("teacher-goto-issue-btn"),
  studentScrollHistoryBtn: document.getElementById("student-scroll-history-btn"),
  studentHistoryCard: document.getElementById("student-history-card"),
  studentNetworkLabel: document.getElementById("student-network-label"),
  notFoundLoginBtn: document.getElementById("not-found-login-btn"),
  studentRegisterCard: document.getElementById("student-register-card"),
  staffLoginCard: document.getElementById("staff-login-card"),
  studentRegisterForm: document.getElementById("student-register-form"),
  studentSigninPanel: document.getElementById("student-signin-panel"),
  studentRegisterScreen: document.getElementById("student-register-screen"),
  studentCreatedScreen: document.getElementById("student-created-screen"),
  authTabStudent: document.getElementById("auth-tab-student"),
  authTabStaff: document.getElementById("auth-tab-staff"),
  gotoStudentRegisterBtn: document.getElementById("goto-student-register-btn"),
  backToLoginBtn: document.getElementById("back-to-login-btn"),
  studentRegError: document.getElementById("student-reg-error"),
  createdNicknameDisplay: document.getElementById("created-nickname-display"),
  createdAddressDisplay: document.getElementById("created-address-display"),
  createdCopyBtn: document.getElementById("created-copy-btn"),
  continueStudentDashboardBtn: document.getElementById("continue-student-dashboard-btn"),
  profileAvatarInitials: document.getElementById("profile-avatar-initials"),
  profileCopyBtn: document.getElementById("profile-copy-btn"),
  roleNetworkDisplay: document.getElementById("role-network-display"),
  returnToStudentBtn: document.getElementById("return-to-student-btn"),
  notFoundHomeBtn: document.getElementById("not-found-home-btn"),
  studentSavedWrap: document.getElementById("student-saved-wrap"),
  studentLoginForm: document.getElementById("student-login-form"),
  studentLoginMode: document.getElementById("student-login-mode"),
  gotoStudentRestoreBtn: document.getElementById("goto-student-restore-btn"),
  studentRestoreScreen: document.getElementById("student-restore-screen"),
  backFromRestoreBtn: document.getElementById("back-from-restore-btn"),
  studentRestoreForm: document.getElementById("student-restore-form"),
  studentRestoreUsername: document.getElementById("student-restore-username"),
  studentRestoreUsernameError: document.getElementById("student-restore-username-error"),
  studentRestoreAddress: document.getElementById("student-restore-address"),
  studentRestoreAddressError: document.getElementById("student-restore-address-error"),
  staffCreateAccountBtn: document.getElementById("staff-create-account-btn"),
  studentCardHeading: document.getElementById("student-card-heading"),
  studentCardSub: document.getElementById("student-card-sub"),
  studentAvailabilityStatus: document.getElementById("student-availability-status"),
  staffConnectSpinner: document.getElementById("staff-connect-spinner"),
  staffConnectLabel: document.getElementById("staff-connect-label"),
  staffLoginError: document.getElementById("staff-login-error"),
  studentLoginUsername: document.getElementById("student-login-username"),
  studentLoginError: document.getElementById("student-login-error"),
  studentLoginAddress: document.getElementById("student-login-address"),
  studentLoginAddressError: document.getElementById("student-login-address-error"),
  forgotUsernameBtn: document.getElementById("forgot-username-btn"),
  forgotUsernameNote: document.getElementById("forgot-username-note"),
  teacherStudentSearch: document.getElementById("teacher-student-search"),
  teacherStudentDirectoryList: document.getElementById("teacher-student-directory-list"),
  studentCollisionWrap: document.getElementById("student-collision-wrap"),
  studentCollisionNote: document.getElementById("student-collision-note"),
  studentCollisionSelect: document.getElementById("student-collision-select"),
  studentCollisionNewUsername: document.getElementById("student-collision-new-username"),
  studentCollisionError: document.getElementById("student-collision-error"),
  studentCollisionSaveBtn: document.getElementById("student-collision-save-btn"),
  openStudentProfileBtn: document.getElementById("open-student-profile-btn"),
  checkStatusBtn: document.getElementById("check-status-btn"),
  pendingLogoutBtn: document.getElementById("pending-logout-btn"),
  studentRegNickname: document.getElementById("student-reg-nickname"),
  studentRegBtn: document.getElementById("student-reg-btn"),
  studentMetamaskBtn: document.getElementById("student-metamask-btn"),
  staffConnectBtn: document.getElementById("staff-connect-btn"),
  staffCardHeading: document.getElementById("staff-card-heading"),
  staffCardSub: document.getElementById("staff-card-sub"),
  staffLoginMode: document.getElementById("staff-login-mode"),
  staffLoginForm: document.getElementById("staff-login-form"),
  staffLoginName: document.getElementById("staff-login-name"),
  staffLoginAddress: document.getElementById("staff-login-address"),
  staffCreateScreen: document.getElementById("staff-create-screen"),
  backToStaffLoginBtn: document.getElementById("back-to-staff-login-btn"),
  staffCreateForm: document.getElementById("staff-create-form"),
  staffCreateName: document.getElementById("staff-create-name"),
  staffCreateRole: document.getElementById("staff-create-role"),
  staffCreateAddress: document.getElementById("staff-create-address"),
  staffCreateAddressPreview: document.getElementById("staff-create-address-preview"),
  staffFillMetamaskBtn: document.getElementById("staff-fill-metamask-btn"),
  staffCreateSubmitBtn: document.getElementById("staff-create-submit-btn"),
  roleProfileCard: document.getElementById("role-profile-card"),
  roleCardsGrid: document.getElementById("role-cards-grid"),
  rolePendingCard: document.getElementById("role-pending-card"),
  rolePendingMessage: document.getElementById("role-pending-message"),
  exportRolesBtn: document.getElementById("export-roles-btn"),
  importRolesInput: document.getElementById("import-roles-input"),
};

const COPY_ICON_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const CHECK_ICON_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

function flashCopyIcon(btn) {
  if (!btn) return;
  btn.innerHTML = CHECK_ICON_SVG;
  btn.classList.add("is-copied");
  setTimeout(() => {
    btn.innerHTML = COPY_ICON_SVG;
    btn.classList.remove("is-copied");
  }, 1400);
}

function shortenAddress(address) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function getExplorerTxUrl(txHash) {
  if (!txHash || state.chainId !== SEPOLIA_CHAIN_ID) return null;
  return `${SEPOLIA_EXPLORER_TX}${txHash}`;
}

let bannerTimer = null;
let bannerOpenedAt = 0;

function showBanner(message, type = "info") {
  if (bannerTimer) {
    clearTimeout(bannerTimer);
    bannerTimer = null;
  }
  el.statusBanner.innerHTML = "";
  const span = document.createElement("span");
  span.textContent = message;
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "banner-close-btn";
  closeBtn.setAttribute("aria-label", "Dismiss notification");
  closeBtn.textContent = "×";
  closeBtn.addEventListener("click", () => hideBanner());
  el.statusBanner.append(span, closeBtn);
  el.statusBanner.className = `alert-banner ${type}`;
  el.statusBanner.hidden = false;
  bannerOpenedAt = Date.now();

  bannerTimer = setTimeout(() => {
    hideBanner();
  }, 2000);
}

document.addEventListener("click", () => {
  if (!el.statusBanner || el.statusBanner.hidden) return;
  if (Date.now() - bannerOpenedAt < 100) return;
  hideBanner();
});

function renderTxBanner(txState, message, txHash = null) {
  const bannerType =
    txState === "confirmed" ? "success" : txState === "rejected" ? "error" : "info";

  el.statusBanner.innerHTML = "";
  el.statusBanner.className = `alert-banner ${bannerType}`;

  const main = document.createElement("div");
  main.className = "tx-status-main";

  const badge = document.createElement("span");
  badge.className = `tx-badge ${txState}`;
  badge.textContent =
    txState === "pending"
      ? "Pending"
      : txState === "confirmed"
      ? "Confirmed"
      : "Rejected";

  const text = document.createElement("span");
  text.textContent = message;

  main.append(badge, text);
  el.statusBanner.appendChild(main);

  if (txHash) {
    const links = document.createElement("div");
    links.className = "tx-meta-links";

    const hashEl = document.createElement("code");
    hashEl.textContent = `Tx: ${shortenAddress(txHash)}`;
    hashEl.title = txHash;
    links.appendChild(hashEl);

    const explorerUrl = getExplorerTxUrl(txHash);
    if (explorerUrl) {
      const link = document.createElement("a");
      link.href = explorerUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "tx-link";
      link.textContent = "View on Sepolia Etherscan";
      links.appendChild(link);
    }

    el.statusBanner.appendChild(links);
  }

  el.statusBanner.hidden = false;
  bannerOpenedAt = Date.now();
  if (bannerTimer) {
    clearTimeout(bannerTimer);
    bannerTimer = null;
  }
  if (txState !== "pending") {
    bannerTimer = setTimeout(() => {
      hideBanner();
    }, 2000);
  }
}

function showConfirmDialog({ title, message, confirmLabel = "Confirm" }) {
  return new Promise((resolve) => {
    el.confirmModalTitle.textContent = title;
    el.confirmModalMessage.textContent = message;
    el.confirmModalOk.textContent = confirmLabel;
    el.confirmModal.hidden = false;

    const cleanup = (result) => {
      el.confirmModal.hidden = true;
      el.confirmModalOk.removeEventListener("click", onOk);
      el.confirmModalCancel.removeEventListener("click", onCancel);
      resolve(result);
    };
    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);

    el.confirmModalOk.addEventListener("click", onOk);
    el.confirmModalCancel.addEventListener("click", onCancel);
  });
}

function hideBanner() {
  el.statusBanner.hidden = true;
}

function syncWriteActionButtons() {
  const disabled = state.isTxPending || !state.isSupportedNetwork;
  el.txActionBtns.forEach((btn) => {
    btn.disabled = disabled;
  });
  if (el.issuePreviewBtn) el.issuePreviewBtn.disabled = disabled;
  if (el.roleSubmitBtn) el.roleSubmitBtn.disabled = disabled;
}

function setTxPending(pending) {
  state.isTxPending = pending;
  syncWriteActionButtons();
}

function addActivity(title, detail, txHash = null, status = null) {
  const empty = el.activityList.querySelector(".activity-empty");
  if (empty) {
    empty.remove();
  }

  const item = document.createElement("li");
  item.className = "activity-item";
  const time = new Date().toLocaleTimeString();

  const top = document.createElement("div");
  top.className = "activity-top";
  const titleSpan = document.createElement("span");
  titleSpan.textContent = title;
  const rightSpan = document.createElement("span");
  const effectiveStatus = status || (txHash ? "Confirmed" : "Recorded");
  const statusBadge = document.createElement("span");
  statusBadge.className = `tx-badge ${
    effectiveStatus === "Rejected"
      ? "rejected"
      : effectiveStatus === "Confirmed"
      ? "confirmed"
      : "pending"
  }`;
  statusBadge.style.marginRight = "0.4rem";
  statusBadge.textContent = effectiveStatus;
  rightSpan.append(statusBadge, document.createTextNode(time));
  top.append(titleSpan, rightSpan);

  const shortDetail = String(detail || "").replace(
    /0x[a-fA-F0-9]{40}/g,
    (addr) => shortenAddress(addr)
  );
  const meta = document.createElement("p");
  meta.className = "activity-meta";
  meta.textContent = txHash ? `${shortDetail} • Tx ${shortenAddress(txHash)}` : shortDetail;

  item.append(top, meta);

  const explorerUrl = getExplorerTxUrl(txHash);
  if (explorerUrl) {
    const link = document.createElement("a");
    link.href = explorerUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "tx-link";
    link.textContent = "Sepolia Etherscan";
    item.appendChild(link);
  }

  el.activityList.prepend(item);
}

function updateMilestones(earnedAmount = 0) {
  const earnedNum = Math.max(0, Number(earnedAmount) || 0);
  let reached = 0;

  el.milestoneItems.forEach((item) => {
    const threshold = Number(item.dataset.threshold || 0);
    const isDone = earnedNum >= threshold;
    if (isDone) reached += 1;
    item.classList.toggle("done", isDone);
    const stateEl = item.querySelector(".milestone-state");
    if (stateEl) stateEl.textContent = isDone ? "Reached" : "Locked";
  });
  if (el.milestoneProgress) el.milestoneProgress.textContent = `${reached} / 3 reached`;

  let studentReached = 0;
  document.querySelectorAll(".student-ms-card").forEach((card) => {
    const threshold = Number(card.dataset.threshold || 0);
    const isDone = earnedNum >= threshold;
    if (isDone) studentReached += 1;
    card.classList.toggle("done", isDone);

    const circle = card.querySelector(".student-ms-circle");
    if (circle) circle.textContent = isDone ? "✓" : String(threshold);

    const status = card.querySelector(".student-ms-status");
    if (status) {
      status.className = isDone ? "badge badge-success student-ms-status" : "badge student-ms-status";
      status.textContent = isDone ? "Reached" : "Locked";
    }

    const fill = card.querySelector(".student-ms-fill");
    const pct = threshold > 0 ? Math.min(100, Math.round((earnedNum / threshold) * 100)) : 0;
    if (fill) fill.style.width = `${pct}%`;

    const caption = card.querySelector(".student-ms-caption");
    const displayEarned = Number.isInteger(earnedNum) ? earnedNum : Number(earnedNum.toFixed(2));
    if (caption) caption.textContent = `${Math.min(displayEarned, threshold)} / ${threshold} CRS`;
  });

  const countBadge = document.getElementById("student-milestone-count");
  if (countBadge) {
    countBadge.textContent = `${studentReached} / 3 reached`;
    countBadge.className = studentReached === 3 ? "badge badge-success" : "badge badge-indigo";
  }
}

function isViewAllowed(viewKey) {
  if (viewKey === "roles") return true;
  if (!state.account && state.viewOnlyStudent) {
    return ["student", "student-groups", "student-history"].includes(viewKey);
  }
  if (!state.account || !state.contractAddress) {
    return false;
  }
  const role = getEffectiveRole(state.account);
  const isAdmin = role === "Admin";
  const isTeacher = role === "Teacher";
  const isStudent = role === "Student";
  const isCoord = isCoordinatorAccount(state.account);
  const isDemoWallet = state.demoWallets.some(
    (addr) => addr.toLowerCase() === state.account.toLowerCase()
  );
  if (!isAdmin && !isTeacher && !isStudent) {
    return isDemoWallet && ["allowance", "issue", "balance"].includes(viewKey);
  }
  const studentRestricted = isStudentRestricted();
  if (viewKey === "admin") return isAdmin;
  if (viewKey === "requests") return isAdmin;
  if (viewKey === "teacher") return isTeacher;
  if (viewKey === "coordinator") return isCoord;
  if (viewKey === "student" || viewKey === "student-groups" || viewKey === "student-history") return isStudent;
  if (viewKey === "issue") return !studentRestricted && (isAdmin || isTeacher || isCoord || isDemoWallet);
  if (viewKey === "allowance") return !studentRestricted && (isTeacher || isCoord || isDemoWallet);
  return viewKey === "dashboard" || viewKey === "balance";
}

function switchView(viewKey) {
  const safeView = isViewAllowed(viewKey)
    ? viewKey
    : (state.account || state.viewOnlyStudent) && viewKey !== "roles"
    ? "not-found"
    : "roles";
  state.activeView = safeView;
  if (!state.txPending && el.statusBanner && !el.statusBanner.hidden) {
    hideBanner();
  }
  el.navItems.forEach((btn) => {
    const active = btn.dataset.view === safeView;
    btn.classList.toggle("active", active);
    if (active) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  el.views.forEach((section) => {
    const active = section.id === `view-${safeView}`;
    section.hidden = !active;
    section.classList.toggle("active", active);
  });

  el.pageHeading.textContent = VIEW_TITLES[safeView] || "Role access";
  if (typeof closeProfileDropdown === "function") closeProfileDropdown();
}

function resetTokenUI() {
  state.ownBalanceRaw = 0n;
  el.tokenName.textContent = "—";
  el.tokenSymbol.textContent = "—";
  el.tokenSupply.textContent = "—";
  el.ownBalance.textContent = "—";
  el.walletOwnBalance.textContent = "—";
  el.walletUnit.textContent = "CRS";
}

function resetSession(message = "Logged out.") {
  state.provider = null;
  state.signer = null;
  state.account = null;
  state.viewOnlyStudent = null;
  state.hasAutoRouted = false;
  state.chainId = null;
  state.contractAddress = null;
  state.deployerAddress = null;
  state.configuredTeachers = [];
  state.demoWallets = [];
  state.contract = null;
  state.isSupportedNetwork = false;
  state.milestones.wallet = false;
  state.milestones.contract = false;
  setTxPending(false);

  if (el.accountChip) el.accountChip.hidden = true;
  if (el.switchAccountBtn) el.switchAccountBtn.hidden = true;
  if (el.topbarLogoutBtn) el.topbarLogoutBtn.hidden = true;
  if (el.resetBtn) el.resetBtn.hidden = true;
  el.appShell.classList.remove("no-sidebar");
  el.connectBtn.hidden = true;
  if (el.networkDot) el.networkDot.className = "status-dot offline";
  if (el.networkLabel) el.networkLabel.textContent = "Not connected";
  el.networkSwitchRow.hidden = true;
  el.walletOwnAddress.textContent = "Connect wallet to view address";

  resetTokenUI();
  updateMilestones();
  updateRoleUI();
  if (message) {
    showBanner(message, "info");
  }
}

function validateAddress(address, label) {
  if (!ethers.isAddress(address)) {
    return `${label} is not a valid Ethereum address.`;
  }
  if (address.toLowerCase() === ethers.ZeroAddress) {
    return `${label} cannot be the zero address (0x000...000).`;
  }
  return null;
}

function parsePositiveAmount(amountText, label) {
  const trimmed = amountText.trim();
  if (!trimmed) {
    return { error: `Enter a ${label}.` };
  }
  try {
    const parsed = ethers.parseUnits(trimmed, state.decimals);
    if (parsed <= 0n) {
      return { error: `${label} must be greater than 0.` };
    }
    return { value: parsed };
  } catch {
    return { error: `${label} is invalid or has too many decimal places.` };
  }
}

function formatTxError(error) {
  const nestedCode =
    error?.error?.code ??
    error?.info?.error?.code ??
    error?.data?.originalError?.code ??
    error?.code;
  const rawMsg = String(
    error?.error?.message ||
      error?.info?.error?.message ||
      error?.reason ||
      error?.shortMessage ||
      error?.message ||
      ""
  );

  if (nestedCode === "ACTION_REJECTED" || nestedCode === 4001 || error?.code === "ACTION_REJECTED") {
    return "Request rejected in MetaMask.";
  }
  if (nestedCode === 4100 || rawMsg.toLowerCase().includes("not been authorized")) {
    return "Account or method is not authorized in MetaMask. Click Connect MetaMask to authorize.";
  }
  if (nestedCode === -32002 || rawMsg.toLowerCase().includes("already pending")) {
    return "A MetaMask request is already pending. Open the MetaMask extension to respond.";
  }
  if (rawMsg.includes("ERC20InsufficientBalance")) {
    return "Insufficient CRS balance for this transfer.";
  }
  if (rawMsg.includes("ERC20InsufficientAllowance")) {
    return "Transfer amount exceeds the approved mentor allowance.";
  }
  if (rawMsg.includes("ERC20InvalidReceiver")) {
    return "Invalid recipient address.";
  }
  if (
    nestedCode === "NONCE_EXPIRED" ||
    rawMsg.toLowerCase().includes("nonce too high") ||
    rawMsg.toLowerCase().includes("nonce too low") ||
    rawMsg.toLowerCase().includes("incorrect nonce")
  ) {
    return "MetaMask nonce is out of sync with your local Hardhat chain. Open MetaMask → Settings → Developer tools (or Advanced / Transactions) → Clear activity tab data, then try again.";
  }
  if (
    nestedCode === "INSUFFICIENT_FUNDS" ||
    rawMsg.toLowerCase().includes("insufficient funds")
  ) {
    return "Not enough test ETH for gas fees in this wallet.";
  }
  if (!rawMsg || rawMsg.toLowerCase().includes("could not coalesce error")) {
    return "MetaMask request failed. Open MetaMask to check your account and network, then try again.";
  }
  return rawMsg;
}

async function loadContractAndTokenData() {
  if (!state.provider || !state.signer || !state.account) return false;

  const network = await state.provider.getNetwork();
  state.chainId = network.chainId.toString();
  const chainEntry = CRS_CONFIG[state.chainId];

  if (el.networkLabel) el.networkLabel.textContent = `Chain ${state.chainId} (${chainEntry?.network || network.name})`;

  if (!chainEntry || !chainEntry.address || !chainEntry.abi) {
    state.contractAddress = null;
    state.deployerAddress = null;
    state.configuredTeachers = [];
    state.contract = null;
    state.isSupportedNetwork = false;
    state.milestones.contract = false;
    if (el.networkDot) el.networkDot.className = "status-dot warning";
    el.networkSwitchRow.hidden = false;
    resetTokenUI();
    updateMilestones();
    updateRoleUI();
    syncWriteActionButtons();
    showBanner(
      `Unsupported network (chain ID ${state.chainId}). Switch to Hardhat Local (31337) or Sepolia (11155111). Write actions are disabled.`,
      "warning"
    );
    const switchBtn = document.createElement("button");
    switchBtn.type = "button";
    switchBtn.className = "btn btn-primary btn-sm";
    switchBtn.textContent = "Switch network";
    switchBtn.addEventListener("click", () => {
      switchToTargetNetwork(el.targetChainSelect.value);
    });
    el.statusBanner.appendChild(switchBtn);
    return false;
  }

  // Stale contract check: ensure bytecode exists at configured address on this chain
  const code = await state.provider.getCode(chainEntry.address);
  if (!code || code === "0x") {
    state.contractAddress = null;
    state.deployerAddress = null;
    state.configuredTeachers = [];
    state.contract = null;
    state.isSupportedNetwork = false;
    state.milestones.contract = false;
    if (el.networkDot) el.networkDot.className = "status-dot warning";
    el.networkSwitchRow.hidden = false;
    resetTokenUI();
    updateMilestones();
    updateRoleUI();
    syncWriteActionButtons();
    showBanner(
      `Stale contract detected: no bytecode found at ${shortenAddress(chainEntry.address)} on chain ${state.chainId}. Re-run deploy.js if you restarted your local node. Write actions are disabled.`,
      "warning"
    );
    return false;
  }

  state.contractAddress = chainEntry.address;
  state.deployerAddress = chainEntry.deployer || null;
  state.configuredTeachers = Array.isArray(chainEntry.teachers) ? chainEntry.teachers : [];
  state.demoWallets = Array.isArray(chainEntry.demoWallets) ? chainEntry.demoWallets : [];
  state.contract = new ethers.Contract(chainEntry.address, chainEntry.abi, state.signer);
  state.isSupportedNetwork = true;
  state.milestones.contract = true;
  if (el.networkDot) el.networkDot.className = "status-dot online";
  el.networkSwitchRow.hidden = true;
  syncWriteActionButtons();

  const [name, symbol, decimals, totalSupply, balance] = await Promise.all([
    state.contract.name(),
    state.contract.symbol(),
    state.contract.decimals(),
    state.contract.totalSupply(),
    state.contract.balanceOf(state.account),
  ]);

  state.decimals = Number(decimals);
  state.symbol = symbol;
  state.ownBalanceRaw = balance;

  const formattedSupply = Number(ethers.formatUnits(totalSupply, state.decimals)).toLocaleString();
  const formattedBalance = ethers.formatUnits(balance, state.decimals);

  el.tokenName.textContent = name;
  el.tokenSymbol.textContent = symbol;
  el.tokenSupply.textContent = `${formattedSupply} ${symbol}`;
  el.ownBalance.textContent = `${formattedBalance} ${symbol}`;
  el.walletOwnBalance.textContent = formattedBalance;
  el.walletUnit.textContent = symbol;
  el.walletOwnAddress.textContent = state.account;

  updateMilestones();
  updateRoleUI();
  return true;
}

function renderLookupResult(target, balance) {
  const formatted = ethers.formatUnits(balance, state.decimals);
  el.lookupResult.innerHTML = "";

  const textSpan = document.createElement("span");
  textSpan.textContent = `${shortenAddress(target)} — ${formatted} ${state.symbol}`;
  textSpan.title = target;

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "copy-chip-btn";
  copyBtn.innerHTML = COPY_ICON_SVG;
  copyBtn.setAttribute("aria-label", `Copy address ${shortenAddress(target)}`);
  copyBtn.title = "Copy address";
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(target);
      flashCopyIcon(copyBtn);
    } catch {
      showBanner(`Address: ${target}`, "info");
    }
  });

  el.lookupResult.append(textSpan, copyBtn);
  el.lookupResult.hidden = false;
}

async function refreshVisibleLookups() {
  if (!state.contract) return;

  const lookupAddr = el.lookupAddress.value.trim();
  if (!el.lookupResult.hidden && ethers.isAddress(lookupAddr)) {
    const bal = await state.contract.balanceOf(lookupAddr);
    renderLookupResult(lookupAddr, bal);
  }

  await refreshMentorLimits();
}

function attachEthereumListeners() {
  if (state.listenersAttached || !window.ethereum) return;
  state.listenersAttached = true;

  window.ethereum.on("accountsChanged", async (accounts) => {
    if (!accounts || accounts.length === 0) {
      resetSession("Logged out: MetaMask account disconnected.");
      addActivity("Logged out", "MetaMask account disconnected.");
      return;
    }

    if (state.account && accounts[0].toLowerCase() !== state.account.toLowerCase()) {
      resetSession("Logged out: MetaMask account changed. Please log in again.");
      addActivity("Logged out", "MetaMask account changed.");
    }
  });

  window.ethereum.on("chainChanged", async (hexChainId) => {
    const decimalChainId = parseInt(hexChainId, 16).toString();
    addActivity("Network changed", `Switched to chain ID ${decimalChainId}`);
    if (state.account) {
      await connectWallet(true);
      await refreshVisibleLookups();
    } else {
      if (el.networkLabel) el.networkLabel.textContent = `Chain ${decimalChainId} (Not connected)`;
    }
  });
}

async function switchToTargetNetwork(targetChainId) {
  if (!window.ethereum) {
    showBanner("MetaMask is not installed. Please install MetaMask to switch networks.", "error");
    return;
  }

  const hexChainId = `0x${Number(targetChainId).toString(16)}`;
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: hexChainId }],
    });
  } catch (error) {
    const isUnrecognizedChain =
      error?.code === 4902 ||
      error?.data?.originalError?.code === 4902 ||
      String(error?.message || "").includes("Unrecognized chain ID");

    if (isUnrecognizedChain && targetChainId === "31337") {
      try {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: "0x7a69",
              chainName: "Hardhat Local",
              rpcUrls: ["http://127.0.0.1:8545"],
              nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
            },
          ],
        });
      } catch (addError) {
        showBanner(formatTxError(addError), "error");
        return;
      }
    } else {
      showBanner(formatTxError(error), "error");
      return;
    }
  }

  if (state.account) {
    await connectWallet(true);
    await refreshVisibleLookups();
  }
}

async function ensureAuthorizedAccount() {
  if (!window.ethereum || !state.account) {
    showBanner("Connect MetaMask before submitting transactions or signatures.", "warning");
    return false;
  }
  const authorized = await window.ethereum.request({ method: "eth_accounts" });
  const match = (authorized || []).find(
    (addr) => addr.toLowerCase() === state.account.toLowerCase()
  );
  if (!match) {
    resetSession("Account is not authorized in MetaMask. Click Connect MetaMask to authorize.");
    return false;
  }
  return true;
}

async function connectWallet(silent = false) {
  if (typeof setStaffLoginError === "function") setStaffLoginError("");
  if (!window.ethereum) {
    if (typeof setStaffLoginError === "function") {
      setStaffLoginError("MetaMask is not installed.", true);
    }
    showBanner("MetaMask is not installed. Please install MetaMask to continue.", "error");
    return;
  }

  if (!silent && typeof setStaffConnecting === "function") {
    setStaffConnecting(true);
  }
  try {
    if (!silent) {
      await window.ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
      await window.ethereum.request({ method: "eth_requestAccounts" });
    }

    const authorizedAccounts = await window.ethereum.request({ method: "eth_accounts" });
    if (!authorizedAccounts || authorizedAccounts.length === 0) {
      resetSession(
        silent
          ? "MetaMask account disconnected or not authorized."
          : "No MetaMask account authorized."
      );
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner(authorizedAccounts[0]);
    const account = await signer.getAddress();

    const stillAuthorized = authorizedAccounts.some(
      (addr) => addr.toLowerCase() === account.toLowerCase()
    );
    if (!stillAuthorized) {
      resetSession("Selected account is not authorized in MetaMask.");
      return;
    }

    state.provider = provider;
    state.signer = signer;
    state.account = account;
    state.milestones.wallet = true;

    if (el.accountAddress) el.accountAddress.textContent = shortenAddress(account);
    if (el.accountChip) el.accountChip.hidden = false;
    if (el.switchAccountBtn) el.switchAccountBtn.hidden = false;
    el.connectBtn.hidden = true;
    if (el.resetBtn) el.resetBtn.hidden = false;

    attachEthereumListeners();
    const ok = await loadContractAndTokenData();
    if (ok) {
      hideBanner();
      if (typeof setStaffLoginError === "function") setStaffLoginError("");
    } else if (typeof setStaffLoginError === "function" && !state.isSupportedNetwork) {
      setStaffLoginError(
        `Wrong network (Chain ${state.chainId || "unknown"}). Switch to Hardhat Local (31337) or Sepolia (11155111).`
      );
    }
    if (!silent) {
      addActivity("Wallet connected", `Connected as ${account}`);
    }
  } catch (err) {
    console.log(err.code, err.error, err.info);
    const formatted = formatTxError(err);
    if (typeof setStaffLoginError === "function") setStaffLoginError(formatted);
    resetSession(formatted);
  } finally {
    if (!silent && typeof setStaffConnecting === "function") {
      setStaffConnecting(false);
    }
  }
}

function validateNetworkAndContract() {
  if (!state.account || !state.provider) {
    showBanner("Connect MetaMask before submitting transactions.", "warning");
    return false;
  }
  if (!state.contract) {
    showBanner(
      `Cannot submit: no active CampusRewardToken contract on chain ID ${state.chainId || "unknown"}.`,
      "warning"
    );
    return false;
  }
  return true;
}

async function getLocalEthBalance(address) {
  const rpcUrl = CRS_CONFIG["31337"]?.rpcUrl || "http://127.0.0.1:8545";
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_getBalance",
      params: [address, "latest"],
      id: 1,
    }),
  });
  const data = await res.json();
  if (data.error || !data.result) return null;
  return BigInt(data.result);
}

async function ensureLocalTestEth(address) {
  if (state.chainId !== "31337" || !address) return false;
  const rpcUrl = CRS_CONFIG["31337"]?.rpcUrl || "http://127.0.0.1:8545";
  const tenEthHex = "0x8ac7230489e80000"; // 10 * 10^18 wei
  try {
    const res = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "hardhat_setBalance",
        params: [address, tenEthHex],
        id: 1,
      }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return !data.error;
  } catch {
    return false;
  }
}

async function executeTransaction({
  pendingLabel,
  sendFn,
  onConfirmed,
  allowCoordinatorSpend = false,
}) {
  if (isStudentRestricted() && !(allowCoordinatorSpend && isCoordinatorAccount(state.account))) {
    showBanner("Students can only receive and view points.", "warning");
    return;
  }
  if (state.isTxPending) {
    showBanner("A transaction is already pending. Please wait for it to finish.", "warning");
    return;
  }
  if (!validateNetworkAndContract()) return;
  if (!(await ensureAuthorizedAccount())) return;

  try {
    if (state.chainId === "31337") {
      // Read directly from Hardhat RPC to bypass stale MetaMask balance cache
      const minGasEth = ethers.parseEther("0.05");
      const localBal = await getLocalEthBalance(state.account);
      if (localBal === null || localBal < minGasEth) {
        await ensureLocalTestEth(state.account);
      }
    } else {
      const ethBal = await state.provider.getBalance(state.account);
      if (ethBal === 0n) {
        showBanner(
          `Not enough test ETH for gas in ${shortenAddress(state.account)}.`,
          "error"
        );
        return;
      }
    }
  } catch {
    // Proceed if balance pre-check RPC call fails transiently
  }

  setTxPending(true);
  let txHash = null;

  try {
    renderTxBanner("pending", `${pendingLabel} — waiting for MetaMask signature...`);
    const tx = await sendFn();
    txHash = tx.hash;
    renderTxBanner("pending", `${pendingLabel} — waiting for confirmation...`, txHash);

    await tx.wait();
    await loadContractAndTokenData();
    await refreshVisibleLookups();
    await onConfirmed(txHash);
  } catch (error) {
    console.error("[CRS tx error]", error?.code, error?.error, error?.info, error);
    const reason = formatTxError(error);
    renderTxBanner("rejected", reason, txHash);
    addActivity("Transaction rejected/failed", reason, txHash, "Rejected");
  } finally {
    setTxPending(false);
  }
}

el.navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    hideBanner();
    switchView(btn.dataset.view);
  });
});

el.connectBtn.addEventListener("click", () => connectWallet(false));
if (el.copyAddressBtn) {
  el.copyAddressBtn.addEventListener("click", async () => {
    if (!state.account) return;
    try {
      await navigator.clipboard.writeText(state.account);
      el.copyAddressBtn.textContent = "Copied!";
      setTimeout(() => {
        el.copyAddressBtn.textContent = "Copy";
      }, 1500);
    } catch {
      showBanner(`Wallet address: ${state.account}`, "info");
    }
  });
}
if (el.switchAccountBtn) el.switchAccountBtn.addEventListener("click", () => connectWallet(false));
el.switchNetworkBtn.addEventListener("click", () => {
  switchToTargetNetwork(el.targetChainSelect.value);
});
if (el.resetBtn) {
  el.resetBtn.addEventListener("click", () => {
    resetSession("Session reset. Click Connect MetaMask to reconnect.");
    addActivity("Session reset", "Disconnected wallet session.");
  });
}

el.clearActivityBtn.addEventListener("click", () => {
  el.activityList.innerHTML = '<li class="activity-empty">Activity cleared.</li>';
});

function clearIssuePreview() {
  state.pendingPreview = null;
  el.issuePreviewPanel.hidden = true;
}

function renderIssueReceipt({ category, recipient, amountDisplay, txHash }) {
  el.receiptCategoryBadge.textContent = category;
  el.receiptDetails.innerHTML = "";

  const rows = [
    ["Category", category],
    ["Recipient", recipient],
    ["Amount", `${amountDisplay} ${state.symbol}`],
    ["Time", new Date().toLocaleTimeString()],
    ["Tx Hash", shortenAddress(txHash)],
  ];

  rows.forEach(([label, value]) => {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    row.append(dt, dd);
    el.receiptDetails.appendChild(row);
  });

  const explorerUrl = getExplorerTxUrl(txHash);
  if (explorerUrl) {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = "Explorer";
    const dd = document.createElement("dd");
    const link = document.createElement("a");
    link.href = explorerUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "tx-link";
    link.textContent = "View on Sepolia Etherscan";
    dd.appendChild(link);
    row.append(dt, dd);
    el.receiptDetails.appendChild(row);
  }

  el.issueReceiptCard.hidden = false;
}

const CATEGORY_DEFAULT_AMOUNTS = {
  Volunteering: "10",
  Academic: "20",
  Mentoring: "15",
};

function selectIssueCategory(category) {
  state.selectedCategory = category;
  el.categoryTiles.forEach((btn) => {
    const active = btn.dataset.category === category;
    btn.classList.toggle("selected", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  if (CATEGORY_DEFAULT_AMOUNTS[category]) {
    el.issueAmount.value = CATEGORY_DEFAULT_AMOUNTS[category];
  }
  clearIssuePreview();
}

el.categoryTiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    selectIssueCategory(tile.dataset.category);
  });
});

el.dashboardTiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    const role = getEffectiveRole(state.account);
    if (role !== "Admin" && role !== "Teacher") return;
    selectIssueCategory(tile.dataset.category);
    switchView("issue");
  });
});

el.issueForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (isStudentRestricted()) {
    showBanner("Students can only receive and view points.", "warning");
    return;
  }
  if (!validateNetworkAndContract()) return;

  if (!state.selectedCategory) {
    showBanner("Select a reward category (Volunteering, Academic, or Mentoring) first.", "error");
    return;
  }

  const recipient = el.issueRecipient.value.trim();
  const addrErr = validateAddress(recipient, "Recipient address");
  if (addrErr) {
    showBanner(addrErr, "error");
    return;
  }

  const parsed = parsePositiveAmount(el.issueAmount.value, "Reward amount");
  if (parsed.error) {
    showBanner(parsed.error, "error");
    return;
  }
  if (parsed.value > state.ownBalanceRaw) {
    showBanner("Not enough CRS.", "error");
    return;
  }

  const amountDisplay = el.issueAmount.value.trim();
  state.pendingPreview = {
    category: state.selectedCategory,
    recipient,
    amountDisplay,
    amountRaw: parsed.value,
  };

  el.previewCategoryBadge.textContent = state.selectedCategory;
  el.previewRecipient.textContent = recipient;
  el.previewAmount.textContent = `${amountDisplay} ${state.symbol}`;
  el.issuePreviewPanel.hidden = false;
  hideBanner();
});

el.issueCancelBtn.addEventListener("click", () => {
  clearIssuePreview();
  showBanner("Reward preview cancelled. No transaction was sent.", "info");
});

el.issueConfirmBtn.addEventListener("click", async () => {
  if (!state.pendingPreview) {
    showBanner("Preview a reward before confirming.", "warning");
    return;
  }

  const { category, recipient, amountDisplay, amountRaw } = state.pendingPreview;

  await executeTransaction({
    pendingLabel: `Sending ${amountDisplay} ${state.symbol} (${category})`,
    sendFn: () => state.contract.transfer(recipient, amountRaw),
    onConfirmed: async (txHash) => {
      state.milestones.reward = true;
      updateMilestones();
      clearIssuePreview();
      el.issueForm.reset();
      renderIssueReceipt({ category, recipient, amountDisplay, txHash });
      renderTxBanner(
        "confirmed",
        `Sent ${amountDisplay} ${state.symbol} (${category}) to ${shortenAddress(recipient)}.`,
        txHash
      );
      addActivity(
        `[${category}] Issued ${amountDisplay} ${state.symbol}`,
        `To ${recipient}`,
        txHash
      );
    },
  });
});

el.lookupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateNetworkAndContract()) return;

  const target = el.lookupAddress.value.trim();
  const addrErr = validateAddress(target, "Lookup address");
  if (addrErr) {
    showBanner(addrErr, "error");
    return;
  }

  try {
    const balance = await state.contract.balanceOf(target);
    const formatted = ethers.formatUnits(balance, state.decimals);
    renderLookupResult(target, balance);
    addActivity("Balance lookup", `${shortenAddress(target)} holds ${formatted} ${state.symbol}`);
  } catch (error) {
    showBanner(formatTxError(error), "error");
  }
});

function resolveDropdownOrManual(selectEl, inputEl) {
  if (!selectEl) return "";
  if (selectEl.value === "__manual__") {
    return inputEl ? inputEl.value.trim() : "";
  }
  return selectEl.value.trim();
}

function fillPersonSelect(selectEl, placeholder, items) {
  const prev = selectEl.value;
  selectEl.innerHTML = "";

  const def = document.createElement("option");
  def.value = "";
  def.textContent = placeholder;
  selectEl.appendChild(def);

  const seen = new Set();
  items.forEach(({ address, label }) => {
    if (!address || !ethers.isAddress(address)) return;
    const lower = address.toLowerCase();
    if (seen.has(lower)) return;
    seen.add(lower);
    const opt = document.createElement("option");
    opt.value = address;
    opt.textContent = label;
    selectEl.appendChild(opt);
  });

  const manual = document.createElement("option");
  manual.value = "__manual__";
  manual.textContent = "Enter address manually";
  selectEl.appendChild(manual);

  if (prev && [...selectEl.options].some((o) => o.value === prev)) {
    selectEl.value = prev;
  }
}

function populateMentorDropdowns() {
  const store = loadRoleStore();
  const approved = Object.values(store).filter((e) => e.status === "approved");
  const extraConfiguredTeachers = (state.configuredTeachers || [])
    .filter((addr) => addr && !store[addr.toLowerCase()] && !isAdminAccount(addr))
    .map((addr) => ({
      address: addr,
      nickname: `Teacher ${shortenAddress(addr)}`,
      requestedRole: "Teacher",
    }));
  const allApprovedTeachers = [
    ...approved.filter((e) => e.requestedRole === "Teacher"),
    ...extraConfiguredTeachers,
  ];

  const mentorOptions = [
    ...approved.map((e) => ({
      address: e.address,
      label: `${e.nickname} (${e.requestedRole} • ${shortenAddress(e.address)})`,
    })),
    ...extraConfiguredTeachers.map((e) => ({
      address: e.address,
      label: `${e.nickname} (Configured Teacher)`,
    })),
    ...state.demoWallets.map((addr, idx) => ({
      address: addr,
      label: `Demo Wallet ${idx === 0 ? "B" : "C"} (${shortenAddress(addr)})`,
    })),
  ];

  const giverOptions = [
    ...(state.deployerAddress
      ? [{ address: state.deployerAddress, label: `Admin (${shortenAddress(state.deployerAddress)})` }]
      : []),
    ...allApprovedTeachers.map((e) => ({
      address: e.address,
      label: `${e.nickname} (Teacher • ${shortenAddress(e.address)})`,
    })),
    ...state.demoWallets.map((addr, idx) => ({
      address: addr,
      label: `Demo Wallet ${idx === 0 ? "B" : "C"} (${shortenAddress(addr)})`,
    })),
  ];

  const studentOptions = [
    ...approved
      .filter((e) => e.requestedRole === "Student")
      .map((e) => ({
        address: e.address,
        label: `${e.nickname} (Student • ${shortenAddress(e.address)})`,
      })),
    ...state.demoWallets.map((addr, idx) => ({
      address: addr,
      label: `Demo Wallet ${idx === 0 ? "B" : "C"} (${shortenAddress(addr)})`,
    })),
  ];

  fillPersonSelect(el.mentorSelect, "Select a mentor...", mentorOptions);
  fillPersonSelect(el.tfFromSelect, "Select who gave the limit...", giverOptions);
  fillPersonSelect(el.tfToSelect, "Select a student...", studentOptions);
}

async function refreshMentorLimits() {
  if (!state.contract || !state.account) {
    el.setRemainingLimit.hidden = true;
    el.spendRemainingLimit.hidden = true;
    return;
  }

  const mentorAddr = resolveDropdownOrManual(el.mentorSelect, el.mentorAddress);
  if (ethers.isAddress(mentorAddr)) {
    try {
      const allow = await state.contract.allowance(state.account, mentorAddr);
      el.setRemainingLimit.textContent = `Remaining limit: ${ethers.formatUnits(allow, state.decimals)} ${state.symbol}`;
      el.setRemainingLimit.hidden = false;
    } catch {
      el.setRemainingLimit.hidden = true;
    }
  } else {
    el.setRemainingLimit.hidden = true;
  }

  const giverAddr = resolveDropdownOrManual(el.tfFromSelect, el.tfFrom);
  if (ethers.isAddress(giverAddr)) {
    try {
      const allow = await state.contract.allowance(giverAddr, state.account);
      el.spendRemainingLimit.textContent = `Remaining limit: ${ethers.formatUnits(allow, state.decimals)} ${state.symbol}`;
      el.spendRemainingLimit.hidden = false;
    } catch {
      el.spendRemainingLimit.hidden = true;
    }
  } else {
    el.spendRemainingLimit.hidden = true;
  }
}

el.mentorSelect.addEventListener("change", () => {
  el.mentorManualWrap.hidden = el.mentorSelect.value !== "__manual__";
  refreshMentorLimits();
});
el.mentorAddress.addEventListener("input", () => refreshMentorLimits());

el.tfFromSelect.addEventListener("change", () => {
  el.tfFromManualWrap.hidden = el.tfFromSelect.value !== "__manual__";
  refreshMentorLimits();
});
el.tfFrom.addEventListener("input", () => refreshMentorLimits());

el.tfToSelect.addEventListener("change", () => {
  el.tfToManualWrap.hidden = el.tfToSelect.value !== "__manual__";
});

async function handleApproveOrRevoke(spender, amountText, isRevoke) {
  if (isStudentRestricted()) {
    showBanner("Students can only receive and view points.", "warning");
    return;
  }
  if (!validateNetworkAndContract()) return;

  const addrErr = validateAddress(spender, "Mentor address");
  if (addrErr) {
    showBanner(addrErr, "error");
    return;
  }

  let amount = 0n;
  if (!isRevoke) {
    const parsed = parsePositiveAmount(amountText, "Limit amount");
    if (parsed.error) {
      showBanner(parsed.error, "error");
      return;
    }
    amount = parsed.value;
  }

  const label = isRevoke
    ? `Removing limit for ${shortenAddress(spender)}`
    : `Setting ${amountText.trim()} ${state.symbol} limit for ${shortenAddress(spender)}`;

  await executeTransaction({
    pendingLabel: label,
    sendFn: () => state.contract.approve(spender, amount),
    onConfirmed: async (txHash) => {
      const actionTitle = isRevoke
        ? "Removed mentor limit"
        : `Set ${amountText.trim()} ${state.symbol} mentor limit`;
      renderTxBanner(
        "confirmed",
        `${actionTitle} for ${shortenAddress(spender)}.`,
        txHash
      );
      addActivity(actionTitle, `Mentor ${spender}`, txHash);
    },
  });
}

el.approveForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  await handleApproveOrRevoke(
    resolveDropdownOrManual(el.mentorSelect, el.mentorAddress),
    el.mentorAmount.value,
    false
  );
});

el.revokeBtn.addEventListener("click", async () => {
  const mentorAddr = resolveDropdownOrManual(el.mentorSelect, el.mentorAddress);
  if (ethers.isAddress(mentorAddr)) {
    const ok = await showConfirmDialog({
      title: "Remove Coordinator Limit",
      message: `Set the coordinator limit for ${getNickname(mentorAddr)} (${shortenAddress(mentorAddr)}) to 0 CRS?`,
      confirmLabel: "Remove Limit",
    });
    if (!ok) return;
  }
  await handleApproveOrRevoke(mentorAddr, "0", true);
});

el.transferFromForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isStudentRestricted()) {
    showBanner("Students can only receive and view points.", "warning");
    return;
  }
  if (!validateNetworkAndContract()) return;

  const from = resolveDropdownOrManual(el.tfFromSelect, el.tfFrom);
  const to = resolveDropdownOrManual(el.tfToSelect, el.tfTo);

  const fromErr = validateAddress(from, "Who gave the limit address");
  if (fromErr) {
    showBanner(fromErr, "error");
    return;
  }
  const toErr = validateAddress(to, "Student address");
  if (toErr) {
    showBanner(toErr, "error");
    return;
  }

  const parsed = parsePositiveAmount(el.tfAmount.value, "Amount");
  if (parsed.error) {
    showBanner(parsed.error, "error");
    return;
  }

  const amountDisplay = el.tfAmount.value.trim();
  await executeTransaction({
    pendingLabel: `Sending ${amountDisplay} ${state.symbol} from ${shortenAddress(from)}`,
    sendFn: () => state.contract.transferFrom(from, to, parsed.value),
    onConfirmed: async (txHash) => {
      renderTxBanner(
        "confirmed",
        `Sent ${amountDisplay} ${state.symbol} to ${shortenAddress(to)}.`,
        txHash
      );
      addActivity(
        `Mentor sent ${amountDisplay} ${state.symbol}`,
        `${from} → ${to}`,
        txHash
      );
      el.transferFromForm.reset();
      el.tfFromManualWrap.hidden = true;
      el.tfToManualWrap.hidden = true;
    },
  });
});

// --- Prototype UI-Only Role Management (localStorage keyed by chainId & contractAddress) ---

function getRoleStorageKey() {
  if (!state.chainId || !state.contractAddress) return null;
  return `crs_roles_${state.chainId}_${state.contractAddress.toLowerCase()}`;
}

function loadRoleStore() {
  const key = getRoleStorageKey();
  if (!key) return {};
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveRoleStore(store) {
  const key = getRoleStorageKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(store));
}

function isAdminAccount(address) {
  if (!address || !state.deployerAddress) return false;
  return address.toLowerCase() === state.deployerAddress.toLowerCase();
}

function isConfiguredTeacher(address) {
  if (!address || !Array.isArray(state.configuredTeachers)) return false;
  const lower = address.toLowerCase();
  return state.configuredTeachers.some((a) => a && a.toLowerCase() === lower);
}

function getEffectiveRole(address) {
  if (!address) return "Not connected";
  if (isAdminAccount(address)) return "Admin";
  if (isConfiguredTeacher(address)) return "Teacher";
  const store = loadRoleStore();
  const entry = store[address.toLowerCase()];
  if (!entry) return "Unregistered";
  if (entry.status === "approved") return entry.requestedRole;
  if (entry.status === "pending") return "Pending";
  if (entry.status === "rejected") return "Rejected";
  return "Unregistered";
}

function getGroupStorageKey() {
  if (!state.chainId || !state.contractAddress) return null;
  return `crs_groups_${state.chainId}_${state.contractAddress.toLowerCase()}`;
}

function loadGroupStore() {
  const key = getGroupStorageKey();
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGroupStore(groups) {
  const key = getGroupStorageKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(groups));
}

function getNickname(address) {
  if (!address) return "Unknown";
  if (isAdminAccount(address)) return "Admin (Treasury)";
  const store = loadRoleStore();
  return store[address.toLowerCase()]?.nickname || shortenAddress(address);
}

function getCoordinatedGroups(address) {
  if (!address) return [];
  const lower = address.toLowerCase();
  return loadGroupStore().filter(
    (g) => g.coordinatorAddress && g.coordinatorAddress.toLowerCase() === lower
  );
}

function isCoordinatorAccount(address) {
  return getEffectiveRole(address) === "Student" && getCoordinatedGroups(address).length > 0;
}

async function fetchLiveBalances(addresses) {
  const map = {};
  if (!state.contract || !addresses || addresses.length === 0) return map;
  const unique = [...new Set(addresses.filter((a) => ethers.isAddress(a)))];
  await Promise.all(
    unique.map(async (addr) => {
      try {
        const bal = await state.contract.balanceOf(addr);
        map[addr.toLowerCase()] = `${ethers.formatUnits(bal, state.decimals)} ${state.symbol}`;
      } catch {
        map[addr.toLowerCase()] = "Error";
      }
    })
  );
  return map;
}

async function renderAdminLists() {
  const store = loadRoleStore();
  const entries = Object.values(store);
  const pending = entries.filter((e) => e.status === "pending");
  const configuredExtraTeachers = (state.configuredTeachers || [])
    .filter((addr) => addr && !store[addr.toLowerCase()] && !isAdminAccount(addr))
    .map((addr) => ({
      address: addr,
      nickname: `Configured Teacher (${shortenAddress(addr)})`,
      requestedRole: "Teacher",
      status: "approved",
    }));
  const approvedTeachers = [
    ...entries.filter((e) => e.status === "approved" && e.requestedRole === "Teacher"),
    ...configuredExtraTeachers,
  ];

  el.adminStatSupply.textContent = el.tokenSupply.textContent || "—";
  el.adminStatBalance.textContent = el.ownBalance.textContent || "—";
  const adminHint = document.getElementById("admin-available-hint");
  if (adminHint) adminHint.textContent = `Available: ${el.ownBalance.textContent || "—"}`;
  el.adminStatWallets.textContent = String(entries.length + configuredExtraTeachers.length);
  el.adminStatPending.textContent = String(pending.length);
  el.adminPendingCount.textContent = `${pending.length} pending`;
  el.adminPendingCount.className = pending.length > 0 ? "badge badge-warning" : "badge badge-success";
  el.adminPendingList.innerHTML = "";
  el.adminDirectoryList.innerHTML = "";

  // Populate approved teachers dropdown
  el.adminTeacherSelect.innerHTML = "";
  if (approvedTeachers.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No approved teachers yet";
    el.adminTeacherSelect.appendChild(opt);
  } else {
    approvedTeachers.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.address;
      opt.textContent = `${t.nickname} (${shortenAddress(t.address)})`;
      el.adminTeacherSelect.appendChild(opt);
    });
  }

  if (pending.length === 0) {
    el.adminPendingList.innerHTML = '<li class="activity-empty">No pending role requests.</li>';
  } else {
    pending.forEach((entry) => {
      const li = document.createElement("li");
      li.className = "role-entry";

      const top = document.createElement("div");
      top.className = "role-entry-top";
      const title = document.createElement("strong");
      title.textContent = `${entry.nickname} (${entry.requestedRole})`;
      const badge = document.createElement("span");
      badge.className = "badge badge-indigo";
      badge.textContent = "Pending";
      top.append(title, badge);

      const meta = document.createElement("p");
      meta.className = "role-entry-meta";
      meta.textContent = `${entry.address} • Signed ${new Date(entry.requestedAt).toLocaleString()}`;

      const btnRow = document.createElement("div");
      btnRow.className = "btn-row";

      const approveBtn = document.createElement("button");
      approveBtn.type = "button";
      approveBtn.className = "btn btn-primary btn-sm";
      approveBtn.textContent = "Approve";
      approveBtn.addEventListener("click", () => decideRoleRequest(entry.address, "approved"));

      const rejectBtn = document.createElement("button");
      rejectBtn.type = "button";
      rejectBtn.className = "btn btn-secondary btn-sm";
      rejectBtn.textContent = "Reject";
      rejectBtn.addEventListener("click", () => decideRoleRequest(entry.address, "rejected"));

      btnRow.append(approveBtn, rejectBtn);
      li.append(top, meta, btnRow);
      el.adminPendingList.appendChild(li);
    });
  }

  const allAddresses = [
    ...entries.map((e) => e.address),
    ...configuredExtraTeachers.map((e) => e.address),
  ];
  const balances = await fetchLiveBalances(allAddresses);

  if (allAddresses.length === 0) {
    el.adminDirectoryList.innerHTML =
      '<tr><td colspan="6" class="activity-empty">No registered wallets yet.</td></tr>';
    return;
  }

  function appendAdminRow(nickname, address, roleText, statusText, balanceText) {
    const tr = document.createElement("tr");
    const tdNick = document.createElement("td");
    const nickWrap = document.createElement("span");
    nickWrap.style.display = "inline-flex";
    nickWrap.style.alignItems = "center";
    nickWrap.style.gap = "0.45rem";
    const nickText = document.createElement("span");
    nickText.textContent = nickname;
    const copyNickBtn = document.createElement("button");
    copyNickBtn.type = "button";
    copyNickBtn.className = "copy-chip-btn";
    copyNickBtn.innerHTML = COPY_ICON_SVG;
    copyNickBtn.setAttribute("aria-label", `Copy username ${nickname}`);
    copyNickBtn.title = `Copy username ${nickname}`;
    copyNickBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(nickname);
        flashCopyIcon(copyNickBtn);
      } catch {
        showBanner(`Username: ${nickname}`, "info");
      }
    });
    nickWrap.append(nickText, copyNickBtn);
    tdNick.appendChild(nickWrap);
    const tdAddr = document.createElement("td");
    const addrWrap = document.createElement("span");
    addrWrap.style.display = "inline-flex";
    addrWrap.style.alignItems = "center";
    addrWrap.style.gap = "0.4rem";
    const codeEl = document.createElement("code");
    codeEl.textContent = shortenAddress(address);
    codeEl.title = address;
    const copyAddrBtn = document.createElement("button");
    copyAddrBtn.type = "button";
    copyAddrBtn.className = "copy-chip-btn";
    copyAddrBtn.innerHTML = COPY_ICON_SVG;
    copyAddrBtn.setAttribute("aria-label", `Copy address ${shortenAddress(address)}`);
    copyAddrBtn.title = "Copy address";
    copyAddrBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(address);
        flashCopyIcon(copyAddrBtn);
      } catch {
        showBanner(`Address: ${address}`, "info");
      }
    });
    addrWrap.append(codeEl, copyAddrBtn);
    tdAddr.appendChild(addrWrap);
    const tdRole = document.createElement("td");
    tdRole.textContent = roleText;
    const tdStatus = document.createElement("td");
    const statusBadge = document.createElement("span");
    const lowerStatus = statusText.toLowerCase();
    statusBadge.className =
      lowerStatus === "active" || lowerStatus === "approved"
        ? "badge badge-success"
        : lowerStatus === "pending"
        ? "badge badge-warning"
        : "badge";
    statusBadge.textContent = statusText;
    tdStatus.appendChild(statusBadge);
    const tdBal = document.createElement("td");
    const balStrong = document.createElement("strong");
    balStrong.textContent = balanceText;
    tdBal.appendChild(balStrong);
    const tdAction = document.createElement("td");
    if (lowerStatus === "rejected") {
      const reapproveBtn = document.createElement("button");
      reapproveBtn.type = "button";
      reapproveBtn.className = "btn btn-secondary btn-sm";
      reapproveBtn.textContent = "Re-approve";
      reapproveBtn.addEventListener("click", () => decideRoleRequest(address, "approved"));
      tdAction.appendChild(reapproveBtn);
    } else {
      tdAction.textContent = "";
    }
    tr.append(tdNick, tdAddr, tdRole, tdStatus, tdBal, tdAction);
    el.adminDirectoryList.appendChild(tr);
  }

  const searchText = (el.adminSearchInput?.value || "").trim().toLowerCase();
  const roleFilter = el.adminRoleFilter?.value || "all";

  entries
    .filter((entry) => {
      const matchesSearch =
        !searchText ||
        entry.nickname.toLowerCase().includes(searchText) ||
        entry.address.toLowerCase().includes(searchText);
      const matchesRole =
        roleFilter === "all" ||
        (roleFilter === "pending" && entry.status === "pending") ||
        (roleFilter === "rejected" && entry.status === "rejected") ||
        (entry.status === "approved" && entry.requestedRole === roleFilter);
      return matchesSearch && matchesRole;
    })
    .forEach((entry) => {
      appendAdminRow(
        entry.nickname,
        entry.address,
        entry.requestedRole,
        entry.status.charAt(0).toUpperCase() + entry.status.slice(1),
        balances[entry.address.toLowerCase()] || "—"
      );
    });

  configuredExtraTeachers
    .filter((entry) => {
      const matchesSearch =
        !searchText ||
        entry.nickname.toLowerCase().includes(searchText) ||
        entry.address.toLowerCase().includes(searchText);
      return matchesSearch && (roleFilter === "all" || roleFilter === "Teacher");
    })
    .forEach((entry) => {
      appendAdminRow(
        entry.nickname,
        entry.address,
        "Teacher",
        "Active",
        balances[entry.address.toLowerCase()] || "—"
      );
    });
}

function renderTeacherStudentDirectory(groups) {
  if (!el.teacherStudentDirectoryList) return;
  const search = (el.teacherStudentSearch?.value || "").trim().toLowerCase();
  const studentMap = new Map();
  groups.forEach((g) => {
    (g.members || []).forEach((addr) => {
      const lower = addr.toLowerCase();
      if (!studentMap.has(lower)) {
        studentMap.set(lower, {
          address: addr,
          username: getNickname(addr),
          groups: [],
        });
      }
      studentMap.get(lower).groups.push(g.name);
    });
  });

  const rows = [...studentMap.values()].filter((s) => {
    if (!search) return true;
    return s.username.toLowerCase().includes(search) || s.address.toLowerCase().includes(search);
  });

  el.teacherStudentDirectoryList.innerHTML = "";
  if (rows.length === 0) {
    el.teacherStudentDirectoryList.innerHTML =
      '<tr><td colspan="3" class="activity-empty">No matching students in your groups.</td></tr>';
    return;
  }

  rows.forEach((s) => {
    const tr = document.createElement("tr");
    const tdUser = document.createElement("td");
    const wrap = document.createElement("span");
    wrap.style.display = "inline-flex";
    wrap.style.alignItems = "center";
    wrap.style.gap = "0.45rem";
    const nameSpan = document.createElement("span");
    nameSpan.textContent = s.username;
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-chip-btn";
    copyBtn.innerHTML = COPY_ICON_SVG;
    copyBtn.setAttribute("aria-label", `Copy username ${s.username}`);
    copyBtn.title = `Copy username ${s.username}`;
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(s.username);
        flashCopyIcon(copyBtn);
      } catch {
        showBanner(`Username: ${s.username}`, "info");
      }
    });
    wrap.append(nameSpan, copyBtn);
    tdUser.appendChild(wrap);

    const tdAddr = document.createElement("td");
    const code = document.createElement("code");
    code.textContent = shortenAddress(s.address);
    code.title = s.address;
    tdAddr.appendChild(code);

    const tdGroups = document.createElement("td");
    tdGroups.textContent = s.groups.join(", ");

    tr.append(tdUser, tdAddr, tdGroups);
    el.teacherStudentDirectoryList.appendChild(tr);
  });
}

async function renderTeacherDashboard() {
  if (!state.account || !state.contract) return;

  const formattedOwn = `${ethers.formatUnits(state.ownBalanceRaw, state.decimals)} ${state.symbol}`;
  el.teacherOwnBalance.textContent = formattedOwn;

  const groups = loadGroupStore().filter(
    (g) => g.teacherAddress.toLowerCase() === state.account.toLowerCase()
  );
  renderTeacherStudentDirectory(groups);
  el.teacherGroupCount.textContent = String(groups.length);
  const uniqueStudents = new Set(groups.flatMap((g) => (g.members || []).map((m) => m.toLowerCase())));
  el.teacherStudentCount.textContent = String(uniqueStudents.size);
  try {
    const sentEvs = await state.contract.queryFilter(
      state.contract.filters.Transfer(state.account, null),
      0,
      "latest"
    );
    el.teacherRewardsCount.textContent = String(sentEvs.length);
  } catch {
    el.teacherRewardsCount.textContent = "0";
  }

  const store = loadRoleStore();
  const approvedStudents = Object.values(store).filter(
    (e) => e.status === "approved" && e.requestedRole === "Student"
  );

  // Populate teacher recipient dropdown from all members/coordinators across teacher's groups
  const recipientMap = new Map();
  groups.forEach((g) => {
    if (g.coordinatorAddress) {
      recipientMap.set(
        g.coordinatorAddress.toLowerCase(),
        `${getNickname(g.coordinatorAddress)} (Coordinator • ${g.name})`
      );
    }
    (g.members || []).forEach((m) => {
      if (!recipientMap.has(m.toLowerCase())) {
        recipientMap.set(m.toLowerCase(), `${getNickname(m)} (Student • ${g.name})`);
      }
    });
  });

  if (el.teacherRecipientSelect) {
    el.teacherRecipientSelect.innerHTML = "";
    if (recipientMap.size === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Add students to a group first";
      el.teacherRecipientSelect.appendChild(opt);
    } else {
      recipientMap.forEach((label, lowerAddr) => {
        const opt = document.createElement("option");
        opt.value = lowerAddr;
        opt.textContent = label;
        el.teacherRecipientSelect.appendChild(opt);
      });
    }
  }

  const groupsTbody = document.getElementById("teacher-groups-table-body");
  if (groupsTbody) {
    groupsTbody.innerHTML = "";
    if (groups.length === 0) {
      groupsTbody.innerHTML =
        '<tr><td colspan="4" class="activity-empty">No groups created yet. Click &ldquo;+ Create group&rdquo; to start.</td></tr>';
    } else {
      groups.forEach((group) => {
        const tr = document.createElement("tr");
        const tdName = document.createElement("td");
        const nameBtn = document.createElement("button");
        nameBtn.type = "button";
        nameBtn.className = "auth-link-btn";
        nameBtn.style.marginTop = "0";
        nameBtn.style.padding = "0";
        nameBtn.style.fontWeight = "700";
        nameBtn.textContent = group.name;
        nameBtn.title = `View members of ${group.name}`;
        nameBtn.addEventListener("click", () => openDistributePanel(group));
        tdName.appendChild(nameBtn);

        const tdPurpose = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "badge badge-indigo";
        badge.textContent = group.kind;
        tdPurpose.appendChild(badge);

        const tdCount = document.createElement("td");
        tdCount.textContent = String((group.members || []).length);

        const tdActions = document.createElement("td");
        const row = document.createElement("div");
        row.className = "btn-row";
        const distBtn = document.createElement("button");
        distBtn.type = "button";
        distBtn.className = "btn btn-primary btn-sm";
        distBtn.textContent = "Distribute";
        distBtn.addEventListener("click", () => openDistributePanel(group));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-secondary btn-sm";
        delBtn.textContent = "Remove";
        delBtn.addEventListener("click", async () => {
          const ok = await showConfirmDialog({
            title: "Remove Group",
            message: `Remove "${group.name}"? This deletes the group from this browser.`,
            confirmLabel: "Remove",
          });
          if (!ok) return;
          saveGroupStore(loadGroupStore().filter((g) => g.id !== group.id));
          const distCard = document.getElementById("teacher-distribute-card");
          if (distCard && state.activeDistributeGroupId === group.id) {
            distCard.hidden = true;
            state.activeDistributeGroupId = null;
          }
          updateRoleUI();
          showBanner(`Removed group "${group.name}".`, "info");
          addActivity("Removed group", group.name);
        });

        row.append(distBtn, delBtn);
        tdActions.appendChild(row);
        tr.append(tdName, tdPurpose, tdCount, tdActions);
        groupsTbody.appendChild(tr);
      });
    }
  }

  if (!el.teacherGroupsList) return;
  if (groups.length === 0) {
    el.teacherGroupsList.innerHTML = '<p class="activity-empty">No groups created yet.</p>';
    return;
  }

  const allMemberAddrs = groups.flatMap((g) => [
    ...(g.members || []),
    ...(g.coordinatorAddress ? [g.coordinatorAddress] : []),
  ]);
  const balances = await fetchLiveBalances(allMemberAddrs);
  const earnedMap = {};
  await Promise.all(
    [...new Set(allMemberAddrs.map((a) => a.toLowerCase()))].map(async (lowerAddr) => {
      const { earned } = await loadStudentHistoryAndEarned(
        lowerAddr,
        state.contract,
        state.deployerAddress,
        state.configuredTeachers
      );
      earnedMap[lowerAddr] = Number(earned) || 0;
    })
  );

  el.teacherGroupsList.innerHTML = "";
  groups.forEach((group) => {
    const card = document.createElement("div");
    card.className = "group-card";

    const header = document.createElement("div");
    header.className = "role-entry-top";
    const title = document.createElement("strong");
    title.textContent = `${group.name} (${group.kind})`;
    const coordBadge = document.createElement("span");
    coordBadge.className = "badge badge-indigo";
    coordBadge.textContent = group.coordinatorAddress
      ? `Coordinator: ${getNickname(group.coordinatorAddress)}`
      : "No coordinator";
    header.append(title, coordBadge);
    card.appendChild(header);

    // Controls: Add approved student + Assign coordinator
    const controls = document.createElement("div");
    controls.className = "group-controls";

    const addSelect = document.createElement("select");
    const defaultAddOpt = document.createElement("option");
    defaultAddOpt.value = "";
    defaultAddOpt.textContent =
      approvedStudents.length === 0 ? "No approved students" : "Select student to add...";
    addSelect.appendChild(defaultAddOpt);
    approvedStudents.forEach((st) => {
      if (!(group.members || []).some((m) => m.toLowerCase() === st.address.toLowerCase())) {
        const opt = document.createElement("option");
        opt.value = st.address;
        opt.textContent = `${st.nickname} (${shortenAddress(st.address)})`;
        addSelect.appendChild(opt);
      }
    });

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn-secondary btn-sm";
    addBtn.textContent = "Add Student";
    addBtn.addEventListener("click", () => {
      if (!addSelect.value) return;
      const allGroups = loadGroupStore();
      const target = allGroups.find((g) => g.id === group.id);
      if (!target) return;
      target.members = target.members || [];
      if (!target.members.some((m) => m.toLowerCase() === addSelect.value.toLowerCase())) {
        target.members.push(addSelect.value);
      }
      saveGroupStore(allGroups);
      updateRoleUI();
      addActivity(`Added student to ${group.name}`, getNickname(addSelect.value));
    });

    const coordSelect = document.createElement("select");
    const defaultCoordOpt = document.createElement("option");
    defaultCoordOpt.value = "";
    defaultCoordOpt.textContent = "Assign coordinator...";
    coordSelect.appendChild(defaultCoordOpt);
    (group.members || []).forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m;
      const isViewOnly = Boolean(store[m.toLowerCase()]?.viewOnly);
      opt.textContent = `${getNickname(m)} (${shortenAddress(m)})${isViewOnly ? " — View-only" : ""}`;
      if (group.coordinatorAddress && group.coordinatorAddress.toLowerCase() === m.toLowerCase()) {
        opt.selected = true;
      }
      coordSelect.appendChild(opt);
    });

    const coordBtn = document.createElement("button");
    coordBtn.type = "button";
    coordBtn.className = "btn btn-secondary btn-sm";
    coordBtn.textContent = "Set Coordinator";
    coordBtn.addEventListener("click", () => {
      const selectedAddr = coordSelect.value;
      if (selectedAddr && store[selectedAddr.toLowerCase()]?.viewOnly) {
        showBanner(
          "A view-only student cannot be coordinator. Ask the student to link MetaMask first.",
          "warning"
        );
        return;
      }
      const allGroups = loadGroupStore();
      const target = allGroups.find((g) => g.id === group.id);
      if (!target) return;
      target.coordinatorAddress = selectedAddr || null;
      saveGroupStore(allGroups);
      updateRoleUI();
      if (!target.coordinatorAddress) {
        showBanner(
          `Coordinator removed from ${group.name}. Remember to also set their coordinator limit to 0 in Coordinator limit.`,
          "info"
        );
      }
      addActivity(
        `Updated coordinator for ${group.name}`,
        target.coordinatorAddress ? getNickname(target.coordinatorAddress) : "None"
      );
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-secondary btn-sm";
    delBtn.textContent = "Delete Group";
    delBtn.addEventListener("click", async () => {
      const ok = await showConfirmDialog({
        title: "Delete Group",
        message: `Delete "${group.name}"? This removes the group from this browser.`,
        confirmLabel: "Delete",
      });
      if (!ok) return;
      saveGroupStore(loadGroupStore().filter((g) => g.id !== group.id));
      updateRoleUI();
      addActivity(`Deleted group`, group.name);
    });

    controls.append(addSelect, addBtn, coordSelect, coordBtn, delBtn);
    card.appendChild(controls);

    // Members + live balances
    const memberUl = document.createElement("ul");
    memberUl.className = "member-list";
    if (!group.members || group.members.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "activity-empty";
      emptyLi.textContent = "No students in this group yet.";
      memberUl.appendChild(emptyLi);
    } else {
      group.members.forEach((m) => {
        const li = document.createElement("li");
        li.className = "member-row";
        const isCoord =
          group.coordinatorAddress && group.coordinatorAddress.toLowerCase() === m.toLowerCase();
        const left = document.createElement("span");
        left.textContent = `${getNickname(m)} (${shortenAddress(m)})${isCoord ? " ★ Coordinator" : ""}`;
        const rightWrap = document.createElement("span");
        rightWrap.className = "btn-row";
        const earnedVal = earnedMap[m.toLowerCase()] || 0;
        const msBadge = document.createElement("span");
        msBadge.className = earnedVal >= 50 ? "badge badge-indigo" : "badge";
        msBadge.textContent =
          earnedVal >= 250
            ? "250 CRS ✓"
            : earnedVal >= 100
            ? "100 CRS ✓"
            : earnedVal >= 50
            ? "50 CRS ✓"
            : "0/50 CRS";
        const right = document.createElement("strong");
        right.textContent = `Earned: ${earnedVal} ${state.symbol} • Bal: ${balances[m.toLowerCase()] || "—"}`;
        rightWrap.append(msBadge, right);
        li.append(left, rightWrap);
        memberUl.appendChild(li);
      });
    }
    card.appendChild(memberUl);
    el.teacherGroupsList.appendChild(card);
  });
}

async function refreshCoordLimitAndStudents(groups) {
  const selectedId = el.coordGroupSelect.value || groups[0]?.id;
  const group = groups.find((g) => g.id === selectedId) || groups[0];
  if (!group) return;

  el.coordStudentSelect.innerHTML = "";
  const members = group.members || [];
  if (members.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No students in this group";
    el.coordStudentSelect.appendChild(opt);
  } else {
    members.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m;
      opt.textContent = `${getNickname(m)} (${shortenAddress(m)})`;
      el.coordStudentSelect.appendChild(opt);
    });
  }

  try {
    const allow = await state.contract.allowance(group.teacherAddress, state.account);
    el.coordBalanceBadge.textContent = `Remaining limit: ${ethers.formatUnits(allow, state.decimals)} ${state.symbol}`;
  } catch {
    el.coordBalanceBadge.textContent = "Remaining limit: —";
  }
}

async function renderCoordinatorDashboard() {
  if (!state.account || !state.contract) return;

  const groups = getCoordinatedGroups(state.account);
  if (groups.length === 0) {
    el.coordBalanceBadge.textContent = "Remaining limit: 0";
    el.coordGroupsList.innerHTML =
      '<p class="activity-empty">You are not assigned as coordinator of any group.</p>';
    return;
  }

  const prevGroup = el.coordGroupSelect.value;
  el.coordGroupSelect.innerHTML = "";
  groups.forEach((g) => {
    const opt = document.createElement("option");
    opt.value = g.id;
    opt.textContent = `${g.name} (${g.kind})`;
    el.coordGroupSelect.appendChild(opt);
  });
  if (prevGroup && groups.some((g) => g.id === prevGroup)) {
    el.coordGroupSelect.value = prevGroup;
  }

  await refreshCoordLimitAndStudents(groups);

  const allAddrs = groups.flatMap((g) => g.members || []);
  const balances = await fetchLiveBalances(allAddrs);

  el.coordGroupsList.innerHTML = "";
  groups.forEach((group) => {
    const card = document.createElement("div");
    card.className = "group-card";

    const header = document.createElement("div");
    header.className = "role-entry-top";
    const title = document.createElement("strong");
    title.textContent = `${group.name} (${group.kind})`;
    const teacherBadge = document.createElement("span");
    teacherBadge.className = "badge badge-indigo";
    teacherBadge.textContent = `Teacher: ${getNickname(group.teacherAddress)}`;
    header.append(title, teacherBadge);
    card.appendChild(header);

    const memberUl = document.createElement("ul");
    memberUl.className = "member-list";
    (group.members || []).forEach((m) => {
      const li = document.createElement("li");
      li.className = "member-row";
      const left = document.createElement("span");
      left.textContent = `${getNickname(m)} (${shortenAddress(m)})`;
      const right = document.createElement("strong");
      right.textContent = balances[m.toLowerCase()] || "—";
      li.append(left, right);
      memberUl.appendChild(li);
    });
    card.appendChild(memberUl);
    el.coordGroupsList.appendChild(card);
  });
}

function isStudentRestricted() {
  return !STUDENT_TRANSFER_ENABLED && getEffectiveRole(state.account) === "Student";
}

async function loadEarnedPoints() {
  if (!state.contract || !state.account) return "0";
  const trustedSenders = new Set(
    [state.deployerAddress, ...state.configuredTeachers]
      .filter((addr) => addr && ethers.isAddress(addr))
      .map((addr) => addr.toLowerCase())
  );
  if (trustedSenders.size === 0) return "0";

  try {
    const filter = state.contract.filters.Transfer(null, state.account);
    const events = await state.contract.queryFilter(filter, 0, "latest");
    let earnedRaw = 0n;
    for (const ev of events) {
      const from = ev.args?.from?.toLowerCase();
      if (from && trustedSenders.has(from)) {
        earnedRaw += ev.args.value;
      }
    }
    return ethers.formatUnits(earnedRaw, state.decimals);
  } catch {
    return "0";
  }
}

async function getReadOnlyContract(chainId = "31337") {
  const entry = CRS_CONFIG[chainId];
  if (!entry || !entry.address || !entry.abi) return null;
  const rpcUrl = entry.rpcUrl || (chainId === "31337" ? "http://127.0.0.1:8545" : "");
  if (!rpcUrl) return null;
  const roProvider = new ethers.JsonRpcProvider(rpcUrl);
  return {
    provider: roProvider,
    entry,
    contract: new ethers.Contract(entry.address, entry.abi, roProvider),
  };
}

async function loadStudentHistoryAndEarned(targetAddress, contractInstance, deployerAddr, teachersList) {
  if (!contractInstance || !targetAddress) {
    return { earned: "0", history: [] };
  }
  const trustedSenders = new Set(
    [deployerAddr, ...(teachersList || [])]
      .filter((addr) => addr && ethers.isAddress(addr))
      .map((addr) => addr.toLowerCase())
  );

  try {
    const incomingFilter = contractInstance.filters.Transfer(null, targetAddress);
    const events = await contractInstance.queryFilter(incomingFilter, 0, "latest");
    let earnedRaw = 0n;
    const history = [];

    for (const ev of events) {
      const from = ev.args?.from || "";
      const value = ev.args?.value ?? 0n;
      if (trustedSenders.has(from.toLowerCase())) {
        earnedRaw += value;
      }
      history.push({
        from,
        amount: ethers.formatUnits(value, state.decimals),
        txHash: ev.transactionHash,
        blockNumber: ev.blockNumber,
        isEarned: trustedSenders.has(from.toLowerCase()),
      });
    }
    return {
      earned: ethers.formatUnits(earnedRaw, state.decimals),
      history: history.reverse(),
    };
  } catch {
    return { earned: "0", history: [] };
  }
}

async function renderStudentDashboard() {
  const activeAddress = state.account || state.viewOnlyStudent?.address;
  if (!activeAddress) return;

  const isViewOnly = !state.account && Boolean(state.viewOnlyStudent);
  if (el.studentProfileBadge) el.studentProfileBadge.textContent = isViewOnly ? "Student (View-only)" : "Student";
  if (el.studentNicknameDisplay) el.studentNicknameDisplay.textContent = isViewOnly
    ? state.viewOnlyStudent.nickname
    : getNickname(activeAddress);
  if (el.studentAddressDisplay) {
    el.studentAddressDisplay.textContent = shortenAddress(activeAddress);
    el.studentAddressDisplay.title = activeAddress;
  }
  el.studentUnit.textContent = state.symbol;
  if (el.studentNetworkLabel) {
    el.studentNetworkLabel.textContent = isViewOnly
      ? `Chain ${state.viewOnlyStudent.chainId || "31337"} (Read-only)`
      : el.networkLabel?.textContent || `Chain ${state.chainId || "31337"}`;
  }

  let contractToRead = state.contract;
  let deployerAddr = state.deployerAddress;
  let teachersList = state.configuredTeachers;

  if (isViewOnly) {
    const ro = await getReadOnlyContract(state.viewOnlyStudent.chainId || "31337");
    if (ro) {
      contractToRead = ro.contract;
      deployerAddr = ro.entry.deployer || null;
      teachersList = ro.entry.teachers || [];
      try {
        const [tokName, tokSymbol, bal] = await Promise.all([
          contractToRead.name(),
          contractToRead.symbol(),
          contractToRead.balanceOf(activeAddress),
        ]);
        state.symbol = tokSymbol;
        state.ownBalanceRaw = bal;
        el.tokenName.textContent = tokName;
        el.tokenSymbol.textContent = tokSymbol;
        el.studentUnit.textContent = tokSymbol;
        el.studentOwnBalance.textContent = ethers.formatUnits(bal, state.decimals);
      } catch {
        el.studentOwnBalance.textContent = "0";
      }
    } else {
      el.studentOwnBalance.textContent = "—";
    }
  } else {
    el.studentOwnBalance.textContent = ethers.formatUnits(state.ownBalanceRaw, state.decimals);
  }

  el.studentEarnedPoints.textContent = "Calculating...";
  el.studentHistoryList.innerHTML = '<li class="activity-empty">Loading history...</li>';

  const { earned, history } = await loadStudentHistoryAndEarned(
    activeAddress,
    contractToRead,
    deployerAddr,
    teachersList
  );
  el.studentEarnedPoints.textContent = `${earned} ${state.symbol}`;
  updateMilestones(earned);

  el.studentHistoryList.innerHTML = "";
  if (history.length === 0) {
    el.studentHistoryList.innerHTML = '<li class="activity-empty">No transfers received yet.</li>';
  } else {
    history.forEach((item) => {
      const li = document.createElement("li");
      li.className = "activity-item";
      const top = document.createElement("div");
      top.className = "activity-top";
      const label = document.createElement("span");
      label.textContent = `+${item.amount} ${state.symbol}${item.isEarned ? " (Earned)" : ""}`;
      const blk = document.createElement("span");
      blk.textContent = `Block #${item.blockNumber}`;
      top.append(label, blk);

      const meta = document.createElement("p");
      meta.className = "activity-meta";
      meta.textContent = `From ${shortenAddress(item.from)} • Tx ${shortenAddress(item.txHash)}`;
      li.append(top, meta);
      el.studentHistoryList.appendChild(li);
    });
  }

  const lower = activeAddress.toLowerCase();
  const myGroups = loadGroupStore().filter((g) =>
    (g.members || []).some((m) => m.toLowerCase() === lower)
  );

  if (myGroups.length === 0) {
    el.studentGroupsList.innerHTML =
      '<p class="activity-empty">You have not been added to any groups yet.</p>';
    return;
  }

  el.studentGroupsList.innerHTML = "";
  myGroups.forEach((group) => {
    const card = document.createElement("div");
    card.className = "group-card";
    const top = document.createElement("div");
    top.className = "role-entry-top";
    const title = document.createElement("strong");
    title.textContent = `${group.name} (${group.kind})`;
    const badge = document.createElement("span");
    badge.className = "badge badge-indigo";
    const isCoord =
      group.coordinatorAddress && group.coordinatorAddress.toLowerCase() === lower;
    badge.textContent = isCoord ? "Coordinator" : "Member";
    top.append(title, badge);

    const meta = document.createElement("p");
    meta.className = "role-entry-meta";
    meta.textContent = `Teacher: ${getNickname(group.teacherAddress)} • Members: ${(group.members || []).length}`;
    card.append(top, meta);
    el.studentGroupsList.appendChild(card);
  });
}

async function decideRoleRequest(targetAddress, status) {
  if (!isAdminAccount(state.account)) {
    showBanner("Only the deployer/treasury Admin address can approve or reject roles.", "error");
    return;
  }

  const store = loadRoleStore();
  const key = targetAddress.toLowerCase();
  if (!store[key]) return;

  const ok = await showConfirmDialog({
    title: status === "approved" ? "Approve Role Request" : "Reject Role Request",
    message: `${status === "approved" ? "Approve" : "Reject"} "${store[key].nickname}" (${shortenAddress(targetAddress)}) as ${store[key].requestedRole}?`,
    confirmLabel: status === "approved" ? "Approve" : "Reject",
  });
  if (!ok) return;

  store[key].status = status;
  store[key].decidedAt = new Date().toISOString();
  store[key].decidedBy = state.account;
  saveRoleStore(store);

  updateRoleUI();
  showBanner(
    `Role request for ${store[key].nickname} (${shortenAddress(targetAddress)}) marked as ${status}.`,
    status === "approved" ? "success" : "info"
  );
  addActivity(
    `Role ${status}: ${store[key].nickname}`,
    `${store[key].requestedRole} • ${targetAddress}`
  );
}

function getSavedViewOnlyStudent() {
  try {
    const saved = JSON.parse(localStorage.getItem("crs_active_view_student") || "null");
    if (saved && ethers.isAddress(saved.address)) {
      return saved;
    }
  } catch {
    return null;
  }
  return null;
}

function getStudentRoleStoreContext() {
  const targetChainId = state.chainId || "31337";
  const chainEntry = CRS_CONFIG[targetChainId];
  if (!chainEntry || !chainEntry.address) {
    return { targetChainId, chainEntry: null, storageKey: null, store: {} };
  }
  const storageKey = `crs_roles_${targetChainId}_${chainEntry.address.toLowerCase()}`;
  let store = {};
  try {
    store = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
  } catch {
    store = {};
  }
  return { targetChainId, chainEntry, storageKey, store };
}

function getEntryUsername(entry) {
  return (entry?.username || entry?.nickname || "").trim();
}

function isValidStudentUsername(username) {
  return /^[a-zA-Z0-9_]{3,20}$/.test(username);
}

function setStudentLoginError(msg = "", addressMsg = "") {
  if (el.studentLoginError && el.studentLoginUsername) {
    el.studentLoginError.textContent = msg;
    el.studentLoginError.hidden = !msg;
    el.studentLoginUsername.classList.toggle("is-error", Boolean(msg));
  }
  if (el.studentLoginAddressError && el.studentLoginAddress) {
    el.studentLoginAddressError.textContent = addressMsg;
    el.studentLoginAddressError.hidden = !addressMsg;
    el.studentLoginAddress.classList.toggle("is-error", Boolean(addressMsg));
  }
}

function setStaffConnecting(loading) {
  if (el.staffConnectBtn) {
    el.staffConnectBtn.disabled = loading;
    el.staffConnectBtn.setAttribute("aria-busy", loading ? "true" : "false");
  }
  if (el.staffConnectSpinner) el.staffConnectSpinner.hidden = !loading;
  if (el.staffConnectLabel) {
    el.staffConnectLabel.textContent = loading ? "Connecting MetaMask..." : "Login with MetaMask";
  }
}

function setStaffLoginError(msg, withInstallLink = false) {
  if (!el.staffLoginError) return;
  if (!msg) {
    el.staffLoginError.hidden = true;
    el.staffLoginError.textContent = "";
    return;
  }
  el.staffLoginError.innerHTML = "";
  const span = document.createElement("span");
  span.textContent = msg + (withInstallLink ? " " : "");
  el.staffLoginError.appendChild(span);
  if (withInstallLink) {
    const link = document.createElement("a");
    link.href = "https://metamask.io/download/";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Install MetaMask";
    el.staffLoginError.appendChild(link);
  }
  el.staffLoginError.hidden = false;
}

function updateStudentAvailabilityHint(rawValue) {
  if (!el.studentAvailabilityStatus) return;
  const val = (rawValue || "").trim();
  if (!val) {
    el.studentAvailabilityStatus.hidden = true;
    el.studentAvailabilityStatus.className = "availability-hint";
    return;
  }
  if (!isValidStudentUsername(val)) {
    el.studentAvailabilityStatus.textContent = "3–20 characters: letters, numbers, underscores only";
    el.studentAvailabilityStatus.className = "availability-hint is-invalid";
    el.studentAvailabilityStatus.hidden = false;
    return;
  }
  const { store } = getStudentRoleStoreContext();
  const taken = Object.values(store).some(
    (e) => e && getEntryUsername(e).toLowerCase() === val.toLowerCase()
  );
  if (taken) {
    el.studentAvailabilityStatus.textContent = "Username already taken";
    el.studentAvailabilityStatus.className = "availability-hint is-taken";
    el.studentAvailabilityStatus.hidden = false;
    return;
  }
  el.studentAvailabilityStatus.textContent = "✓ Username is available";
  el.studentAvailabilityStatus.className = "availability-hint is-available";
  el.studentAvailabilityStatus.hidden = false;
}

function setStudentRestoreErrors(usernameMsg = "", addressMsg = "") {
  if (el.studentRestoreUsernameError && el.studentRestoreUsername) {
    el.studentRestoreUsernameError.textContent = usernameMsg;
    el.studentRestoreUsernameError.hidden = !usernameMsg;
    el.studentRestoreUsername.classList.toggle("is-error", Boolean(usernameMsg));
  }
  if (el.studentRestoreAddressError && el.studentRestoreAddress) {
    el.studentRestoreAddressError.textContent = addressMsg;
    el.studentRestoreAddressError.hidden = !addressMsg;
    el.studentRestoreAddress.classList.toggle("is-error", Boolean(addressMsg));
  }
}

function setStudentCollisionError(msg) {
  if (!el.studentCollisionError || !el.studentCollisionNewUsername) return;
  if (!msg) {
    el.studentCollisionError.hidden = true;
    el.studentCollisionNewUsername.classList.remove("is-error");
    return;
  }
  el.studentCollisionError.textContent = msg;
  el.studentCollisionError.hidden = false;
  el.studentCollisionNewUsername.classList.add("is-error");
}

function syncStudentLoginState() {
  if (el.openStudentProfileBtn && el.studentLoginUsername) {
    const hasUser = Boolean(el.studentLoginUsername.value.trim());
    const hasAddr = el.studentLoginAddress ? Boolean(el.studentLoginAddress.value.trim()) : true;
    el.openStudentProfileBtn.disabled = !(hasUser && hasAddr);
  }
  if (el.studentRegBtn && el.studentRegNickname) {
    el.studentRegBtn.disabled = !el.studentRegNickname.value.trim();
  }
}

function closeProfileDropdown() {
  if (el.profileDropdown) el.profileDropdown.hidden = true;
  if (el.profileMenuBtn) el.profileMenuBtn.setAttribute("aria-expanded", "false");
}

function getProfileInitials(name, address) {
  const clean = (name || "").trim();
  if (clean && clean !== "Not set") {
    const parts = clean.split(/[\s_-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }
  return address ? address.slice(2, 4).toUpperCase() : "CR";
}

function renderProfileDropdown({
  name,
  roleLabel,
  address,
  isViewOnly = false,
  isAdmin = false,
  isTeacher = false,
  isStudent = false,
  isCoord = false,
  isDemoWallet = false,
}) {
  if (!el.profileMenuWrap || !el.profileMenuBtn || !el.pmMenuList) return;
  el.profileMenuWrap.hidden = false;
  el.profileMenuBtn.textContent = getProfileInitials(name, address);
  if (el.pmName) el.pmName.textContent = name || "User";
  if (el.pmRoleBadge) el.pmRoleBadge.textContent = roleLabel || "User";
  if (el.pmAddress) {
    el.pmAddress.textContent = address ? shortenAddress(address) : "—";
    el.pmAddress.title = address || "";
  }

  const items = [];
  const addNav = (label, viewKey) => {
    items.push({ label, onClick: () => switchView(viewKey) });
  };

  if (isViewOnly) {
    addNav("Student overview", "student");
    addNav("Group / batch", "student-groups");
    addNav("History", "student-history");
    addNav("My Profile", "roles");
    items.push({ divider: true });
    items.push({
      label: "Sign out",
      danger: true,
      onClick: () => resetSession("Signed out."),
    });
  } else if (isAdmin) {
    addNav("Admin overview", "admin");
    addNav("Pending requests", "requests");
    addNav("Send / check token", "issue");
    addNav("My Profile", "roles");
  } else if (isTeacher) {
    addNav("Teacher overview", "teacher");
    addNav("Send / check token", "issue");
    if (COORDINATOR_FEATURE_ENABLED) addNav("Coordinator limit", "allowance");
    addNav("My Profile", "roles");
  } else if (isStudent) {
    addNav("Student overview", "student");
    addNav("Group / batch", "student-groups");
    addNav("History", "student-history");
    if (COORDINATOR_FEATURE_ENABLED && isCoord) addNav("Give points", "coordinator");
    addNav("My Profile", "roles");
  } else {
    addNav("Role status", "roles");
    if (isDemoWallet) {
      addNav("Give points", "issue");
      addNav("Coordinator limit", "allowance");
    }
  }

  if (!isViewOnly) {
    items.push({ divider: true });
    items.push({ label: "Switch account", onClick: () => connectWallet(false) });
    items.push({
      label: "Sign out",
      danger: true,
      onClick: () => resetSession("Signed out."),
    });
  }

  el.pmMenuList.innerHTML = "";
  items.forEach((item) => {
    if (item.divider) {
      const div = document.createElement("div");
      div.className = "profile-dropdown-divider";
      el.pmMenuList.appendChild(div);
      return;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `profile-dropdown-item${item.danger ? " danger" : ""}`;
    btn.setAttribute("role", "menuitem");
    btn.textContent = item.label;
    btn.addEventListener("click", () => {
      closeProfileDropdown();
      item.onClick();
    });
    el.pmMenuList.appendChild(btn);
  });
}

function openViewOnlyStudentProfile(entry, targetChainId, contractAddress) {
  const profile = {
    address: entry.address,
    nickname: getEntryUsername(entry),
    chainId: targetChainId,
    contractAddress,
  };
  localStorage.setItem("crs_active_view_student", JSON.stringify(profile));
  state.viewOnlyStudent = profile;
  state.hasAutoRouted = false;
  state.chainId = targetChainId;
  state.contractAddress = contractAddress;
  if (el.studentCollisionWrap) el.studentCollisionWrap.hidden = true;
  setStudentLoginError("");
  setStudentCollisionError("");
  updateRoleUI();
  switchView("student");
}

function updateRoleUI() {
  const savedViewStudent = getSavedViewOnlyStudent();
  if (el.forgotUsernameNote && el.forgotUsernameBtn) {
    el.forgotUsernameNote.hidden = true;
    el.forgotUsernameBtn.setAttribute("aria-expanded", "false");
  }
  syncStudentLoginState();

  // Case 1: MetaMask is not connected, and user opened their view-only student profile
  if ((!state.account || !state.contractAddress) && state.viewOnlyStudent) {
    el.sidebar.hidden = false;
    el.appShell.classList.remove("logged-out");
    el.appShell.classList.remove("no-sidebar");
    if (el.topbarLogoutBtn) el.topbarLogoutBtn.hidden = true;
    if (el.resetBtn) el.resetBtn.hidden = false;
    el.loginHero.hidden = true;
    if (el.authSplitShell) el.authSplitShell.hidden = true;
    el.preloginChoices.hidden = true;
    el.roleProfileCard.hidden = false;
    if (el.roleCardsGrid) el.roleCardsGrid.hidden = false;
    el.rolePendingCard.hidden = true;
    el.roleRequestCard.hidden = true;

    if (el.roleChip) {
      el.roleChip.textContent = "Role: Student";
      el.roleChip.hidden = false;
    }
    el.navDashboard.hidden = true;
    el.navIssue.hidden = true;
    if (el.navBalance) el.navBalance.hidden = true;
    el.navAllowance.hidden = true;
    el.navAdmin.hidden = true;
    if (el.navRequests) el.navRequests.hidden = true;
    if (el.adminSendTeacherCard) el.adminSendTeacherCard.hidden = true;
    el.navTeacher.hidden = true;
    el.navCoordinator.hidden = true;
    el.navStudent.hidden = false;
    if (el.navStudentGroups) el.navStudentGroups.hidden = false;
    if (el.navStudentHistory) el.navStudentHistory.hidden = false;
    if (el.navRoles) el.navRoles.hidden = false;
    el.studentSendCard.hidden = true;
    el.coordSendCard.hidden = true;
    if (el.studentExitBtn) el.studentExitBtn.hidden = false;
    el.studentReadonlyNotice.hidden = false;

    el.roleStatusBadge.textContent = "Student";
    el.roleWalletAddress.textContent = state.viewOnlyStudent.address;
    el.roleNicknameDisplay.textContent = state.viewOnlyStudent.nickname;
    el.roleEffectiveDisplay.textContent = "Student";
    el.profileAvatarInitials.textContent = state.viewOnlyStudent.nickname.slice(0, 2).toUpperCase();
    el.roleNetworkDisplay.textContent = `Chain ${state.viewOnlyStudent.chainId || "31337"} (Read-only)`;
    el.studentRegisterScreen.hidden = true;
    el.studentCreatedScreen.hidden = true;

    renderProfileDropdown({
      name: state.viewOnlyStudent.nickname,
      roleLabel: "Student (View-only)",
      address: state.viewOnlyStudent.address,
      isViewOnly: true,
      isStudent: true,
    });

    if (!state.hasAutoRouted) {
      state.hasAutoRouted = true;
      switchView("student");
    } else if (!["student", "student-groups", "student-history", "roles"].includes(state.activeView)) {
      switchView("student");
    }
    renderStudentDashboard();
    return;
  }

  // Case 2: Before login — show ONLY the login page
  if (!state.account || !state.contractAddress) {
    closeProfileDropdown();
    if (el.profileMenuWrap) el.profileMenuWrap.hidden = true;
    el.sidebar.hidden = true;
    el.appShell.classList.add("logged-out");
    el.appShell.classList.remove("no-sidebar");
    if (el.topbarLogoutBtn) el.topbarLogoutBtn.hidden = true;
    if (el.resetBtn) el.resetBtn.hidden = true;
    el.connectBtn.hidden = true;
    el.loginHero.hidden = false;
    if (el.authSplitShell) el.authSplitShell.hidden = false;
    el.preloginChoices.hidden = false;
    if (el.studentLoginMode) el.studentLoginMode.hidden = false;
    el.studentRegisterScreen.hidden = true;
    if (el.studentRestoreScreen) el.studentRestoreScreen.hidden = true;
    if (el.staffLoginMode) el.staffLoginMode.hidden = false;
    if (el.staffCreateScreen) el.staffCreateScreen.hidden = true;
    if (el.staffCardHeading) el.staffCardHeading.textContent = "Staff";
    if (el.staffCardSub) el.staffCardSub.textContent = "Teachers and admins sign in with MetaMask.";
    if (el.studentCardHeading) el.studentCardHeading.textContent = "Student";
    if (el.studentCardSub) el.studentCardSub.textContent = "Track your balance and see group activity.";
    el.studentCreatedScreen.hidden = true;
    el.roleProfileCard.hidden = true;
    if (el.roleCardsGrid) el.roleCardsGrid.hidden = true;
    el.rolePendingCard.hidden = true;
    el.roleRequestCard.hidden = true;
    if (el.roleChip) el.roleChip.hidden = true;
    el.navDashboard.hidden = true;
    if (el.navBalance) el.navBalance.hidden = true;
    el.navIssue.hidden = true;
    el.navAllowance.hidden = true;
    el.navAdmin.hidden = true;
    if (el.navRequests) el.navRequests.hidden = true;
    if (el.adminSendTeacherCard) el.adminSendTeacherCard.hidden = true;
    el.navTeacher.hidden = true;
    el.navCoordinator.hidden = true;
    el.navStudent.hidden = true;
    if (el.navStudentGroups) el.navStudentGroups.hidden = true;
    if (el.navStudentHistory) el.navStudentHistory.hidden = true;
    if (el.navRoles) el.navRoles.hidden = false;
    el.studentSendCard.hidden = false;
    el.coordSendCard.hidden = false;
    if (el.studentExitBtn) el.studentExitBtn.hidden = true;
    el.studentReadonlyNotice.hidden = true;
    switchView("roles");
    el.pageHeading.textContent = "Login";
    return;
  }

  // Case 3: MetaMask is connected
  el.loginHero.hidden = true;
  if (el.authSplitShell) el.authSplitShell.hidden = true;
  el.preloginChoices.hidden = true;
  if (el.studentExitBtn) el.studentExitBtn.hidden = true;
  if (el.resetBtn) el.resetBtn.hidden = false;

  const role = getEffectiveRole(state.account);
  const store = loadRoleStore();
  const entry = store[state.account.toLowerCase()];
  const isAdmin = role === "Admin";
  const isTeacher = role === "Teacher";
  const isStudent = role === "Student";
  const isCoord = isCoordinatorAccount(state.account);
  const isDemoWallet = state.demoWallets.some(
    (addr) => addr.toLowerCase() === state.account.toLowerCase()
  );
  const isUnregisteredOrPending = !isAdmin && !isTeacher && !isStudent;
  const showSidebar = !isUnregisteredOrPending || isDemoWallet;
  el.sidebar.hidden = !showSidebar;
  el.appShell.classList.remove("logged-out");
  el.appShell.classList.toggle("no-sidebar", !showSidebar);
  if (el.topbarLogoutBtn) el.topbarLogoutBtn.hidden = showSidebar;
  const studentRestricted = isStudentRestricted();
  const canIssue = !studentRestricted && (isAdmin || isTeacher || isCoord || isDemoWallet);
  const canUseAllowance =
    COORDINATOR_FEATURE_ENABLED && !studentRestricted && (isTeacher || isCoord || isDemoWallet);

  if (el.roleChip) {
    el.roleChip.textContent = `Role: ${role}`;
    el.roleChip.hidden = false;
  }

  if (isUnregisteredOrPending) {
    el.navDashboard.hidden = true;
    el.navIssue.hidden = !isDemoWallet;
    if (el.navBalance) el.navBalance.hidden = true;
    el.navAllowance.hidden = !canUseAllowance;
    el.navAdmin.hidden = true;
    if (el.navRequests) el.navRequests.hidden = true;
    if (el.adminSendTeacherCard) el.adminSendTeacherCard.hidden = true;
    el.navTeacher.hidden = true;
    if (el.navCoordinator) el.navCoordinator.hidden = true;
    el.navStudent.hidden = true;
    if (el.navStudentGroups) el.navStudentGroups.hidden = true;
    if (el.navStudentHistory) el.navStudentHistory.hidden = true;
    if (el.navRoles) el.navRoles.hidden = false;
    if (
      state.activeView !== "roles" &&
      !(isDemoWallet && ["allowance", "issue", "balance"].includes(state.activeView))
    ) {
      switchView("roles");
    }
  } else {
    el.navDashboard.hidden = isStudent || isAdmin || isTeacher;
    if (el.navBalance) el.navBalance.hidden = true;
    if (el.navRoles) el.navRoles.hidden = false;
    el.navAdmin.hidden = !isAdmin;
    if (el.navRequests) el.navRequests.hidden = !isAdmin;
    if (el.adminSendTeacherCard) el.adminSendTeacherCard.hidden = !isAdmin;
    const issueSendGrid = document.getElementById("issue-send-grid");
    if (issueSendGrid) issueSendGrid.classList.toggle("single-col", !isAdmin);
    el.navTeacher.hidden = !isTeacher;
    if (el.navCoordinator) el.navCoordinator.hidden = !(COORDINATOR_FEATURE_ENABLED && isCoord);
    el.navStudent.hidden = !isStudent;
    if (el.navStudentGroups) el.navStudentGroups.hidden = !isStudent;
    if (el.navStudentHistory) el.navStudentHistory.hidden = !isStudent;
    el.navIssue.hidden = !canIssue;
    el.navAllowance.hidden = !canUseAllowance;
  }

  el.mentorSetCard.hidden = !(isAdmin || isTeacher || isDemoWallet);
  el.mentorSpendCard.hidden = !(isCoord || isDemoWallet);
  el.mentorConnectedNote.textContent = `Mentor: ${getNickname(state.account)} (${shortenAddress(state.account)})`;
  populateMentorDropdowns();
  refreshMentorLimits();

  el.studentSendCard.hidden = studentRestricted;
  el.coordSendCard.hidden = !isCoord;
  el.studentReadonlyNotice.hidden = !studentRestricted;
  el.dashboardSummaryGrid.hidden = isStudent;
  el.dashboardCategoryCard.hidden = !(isAdmin || isTeacher);

  if (
    !isUnregisteredOrPending &&
    ((state.activeView === "admin" && !isAdmin) ||
      (state.activeView === "teacher" && !isTeacher) ||
      (state.activeView === "coordinator" && !(COORDINATOR_FEATURE_ENABLED && isCoord)) ||
      (state.activeView === "student" && !isStudent) ||
      (state.activeView === "issue" && !canIssue) ||
      (state.activeView === "allowance" && !canUseAllowance))
  ) {
    switchView(isStudent ? "student" : isTeacher ? "teacher" : isAdmin ? "admin" : "dashboard");
  } else if (!state.hasAutoRouted && state.activeView === "roles") {
    state.hasAutoRouted = true;
    if (isAdmin) switchView("admin");
    else if (isTeacher) switchView("teacher");
    else if (isStudent) switchView("student");
  }

  el.roleStatusBadge.textContent = role;
  el.roleWalletAddress.textContent = state.account;
  const nick = isAdmin ? "Admin" : isConfiguredTeacher(state.account) ? entry?.nickname || "Configured Teacher" : entry?.nickname || "Not set";
  renderProfileDropdown({
    name: nick,
    roleLabel: isCoord ? "Student • Coordinator" : role,
    address: state.account,
    isAdmin,
    isTeacher,
    isStudent,
    isCoord,
    isDemoWallet,
  });
  el.roleNicknameDisplay.textContent = nick;
  el.profileAvatarInitials.textContent = nick.slice(0, 2).toUpperCase();
  el.roleNetworkDisplay.textContent = el.networkLabel?.textContent || `Chain ${state.chainId}`;
  el.studentRegisterScreen.hidden = true;
  el.studentCreatedScreen.hidden = true;
  el.roleEffectiveDisplay.textContent = isAdmin
    ? "Admin"
    : entry?.status === "pending"
    ? `Pending (${entry.requestedRole})`
    : entry?.status === "rejected"
    ? `Rejected (${entry.requestedRole})`
    : role;

  const isPending = entry?.status === "pending";
  if (el.roleCardsGrid) el.roleCardsGrid.hidden = false;
  el.roleProfileCard.hidden = isPending;
  el.roleRequestCard.hidden = isAdmin || isTeacher || isStudent || isPending;
  el.rolePendingCard.hidden = !isPending;
  if (isPending) {
    el.rolePendingMessage.textContent = "Waiting for admin approval.";
  }

  if (isAdmin) renderAdminLists();
  if (isTeacher) renderTeacherDashboard();
  if (isCoord) renderCoordinatorDashboard();
  if (isStudent) renderStudentDashboard();
}

el.roleRequestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateNetworkAndContract()) return;

  if (isAdminAccount(state.account)) {
    showBanner("The deployer/treasury address is already Admin.", "info");
    return;
  }

  const nickname = el.roleNickname.value.trim();
  const requestedRole = el.roleChoice.value;

  if (nickname.length < 2 || nickname.length > 32) {
    showBanner("Enter a nickname between 2 and 32 characters (no real names or enrollment numbers).", "error");
    return;
  }
  if (!/^[a-zA-Z0-9 _-]+$/.test(nickname)) {
    showBanner("Use only letters, numbers, spaces, hyphens, or underscores.", "error");
    return;
  }
  const existingStore = loadRoleStore();
  const lowerSelf = state.account.toLowerCase();
  const existingByAddr =
    existingStore[lowerSelf] ||
    Object.values(existingStore).find((e) => e && e.address && e.address.toLowerCase() === lowerSelf);
  if (isConfiguredTeacher(state.account) || existingByAddr?.status === "approved") {
    showBanner(
      `Account already exists (${existingByAddr?.requestedRole || "Teacher"}). One wallet cannot create multiple accounts.`,
      "warning"
    );
    return;
  }
  if (existingByAddr?.status === "pending") {
    showBanner("Account already exists. Your request is waiting for Admin approval.", "info");
    return;
  }
  if (existingByAddr?.status === "rejected") {
    showBanner("This wallet already has a rejected request. Contact Admin to review it.", "warning");
    return;
  }
  const duplicateNick = Object.values(existingStore).some(
    (e) =>
      e &&
      e.address &&
      e.address.toLowerCase() !== state.account.toLowerCase() &&
      typeof e.nickname === "string" &&
      e.nickname.toLowerCase() === nickname.toLowerCase()
  );
  if (duplicateNick) {
    showBanner("That nickname is already in use. Please choose another.", "error");
    return;
  }
  if (requestedRole !== "Teacher" && requestedRole !== "Student") {
    showBanner("Select either Teacher or Student.", "error");
    return;
  }

  const requestedAt = new Date().toISOString();
  const message =
    `Campus Reward System Role Request (UI-Only)\n` +
    `Chain ID: ${state.chainId}\n` +
    `Contract: ${state.contractAddress}\n` +
    `Wallet: ${state.account}\n` +
    `Nickname: ${nickname}\n` +
    `Requested Role: ${requestedRole}\n` +
    `Timestamp: ${requestedAt}`;

  try {
    if (!window.ethereum) {
      showBanner("MetaMask is not installed.", "error");
      return;
    }
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    if (!accounts || accounts.length === 0) {
      showBanner("No MetaMask account authorized.", "warning");
      return;
    }

    const freshProvider = new ethers.BrowserProvider(window.ethereum);
    const freshSigner = await freshProvider.getSigner();
    if (freshSigner.address.toLowerCase() !== state.account.toLowerCase()) {
      showBanner("Active MetaMask wallet changed. Updating displayed wallet...", "warning");
      await connectWallet(true);
      return;
    }

    state.provider = freshProvider;
    state.signer = freshSigner;

    showBanner("Sign the role request message in MetaMask...", "info");
    const signature = await freshSigner.signMessage(message);
    const recovered = ethers.verifyMessage(message, signature);
    if (recovered.toLowerCase() !== state.account.toLowerCase()) {
      showBanner("Signature verification failed for the active MetaMask account.", "error");
      return;
    }

    const store = loadRoleStore();
    store[state.account.toLowerCase()] = {
      address: state.account,
      nickname,
      requestedRole,
      status: "pending",
      signature,
      message,
      requestedAt,
    };
    saveRoleStore(store);

    updateRoleUI();
    el.roleRequestForm.reset();
    showBanner(
      `Signed role request (${requestedRole} as "${nickname}") saved locally. Awaiting Admin approval.`,
      "success"
    );
    addActivity(`Role requested: ${requestedRole}`, `Nickname "${nickname}" • Pending Admin approval`);
  } catch (err) {
    console.log(err.code, err.error, err.info);
    const code = err?.error?.code ?? err?.info?.error?.code ?? err?.code;
    if (code === 4100) {
      resetSession(formatTxError(err));
    } else {
      showBanner(formatTxError(err), "error");
    }
  }
});

async function sendSimpleTransfer(recipient, amountText, labelPrefix, onDone) {
  if (isStudentRestricted()) {
    showBanner("Students can only receive and view points.", "warning");
    return;
  }
  if (!validateNetworkAndContract()) return;

  const addrErr = validateAddress(recipient, "Recipient address");
  if (addrErr) {
    showBanner(addrErr, "error");
    return;
  }

  const parsed = parsePositiveAmount(amountText, "Amount");
  if (parsed.error) {
    showBanner(parsed.error, "error");
    return;
  }
  if (parsed.value > state.ownBalanceRaw) {
    showBanner("Not enough CRS.", "error");
    return;
  }

  const amountDisplay = amountText.trim();
  await executeTransaction({
    pendingLabel: `${labelPrefix}: ${amountDisplay} ${state.symbol}`,
    sendFn: () => state.contract.transfer(recipient, parsed.value),
    onConfirmed: async (txHash) => {
      state.milestones.reward = true;
      updateMilestones();
      renderTxBanner(
        "confirmed",
        `Sent ${amountDisplay} ${state.symbol} to ${getNickname(recipient)} (${shortenAddress(recipient)}).`,
        txHash
      );
      addActivity(`${labelPrefix} ${amountDisplay} ${state.symbol}`, `To ${recipient}`, txHash);
      if (onDone) onDone();
    },
  });
}

el.adminSendTeacherForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!isAdminAccount(state.account)) {
    showBanner("Only Admin can send teacher allocations from this panel.", "error");
    return;
  }
  await sendSimpleTransfer(
    el.adminTeacherSelect.value,
    el.adminTeacherAmount.value,
    "Admin → Teacher",
    () => el.adminSendTeacherForm.reset()
  );
});

el.adminRefreshBalancesBtn.addEventListener("click", () => renderAdminLists());
el.adminSearchInput.addEventListener("input", () => renderAdminLists());
el.adminRoleFilter.addEventListener("change", () => renderAdminLists());
el.teacherRefreshBtn.addEventListener("click", () => renderTeacherDashboard());

const teacherOverviewPanel = document.getElementById("teacher-overview-panel");
const teacherCreateGroupScreen = document.getElementById("teacher-create-group-screen");
const teacherOpenCreateGroupBtn = document.getElementById("teacher-open-create-group-btn");
const teacherBackToGroupsBtn = document.getElementById("teacher-back-to-groups-btn");
const teacherCancelCreateBtn = document.getElementById("teacher-cancel-create-btn");
const draftStudentUsername = document.getElementById("draft-student-username");
const draftStudentAddress = document.getElementById("draft-student-address");
const draftStudentError = document.getElementById("draft-student-error");
const draftAddStudentBtn = document.getElementById("draft-add-student-btn");
const draftStudentsList = document.getElementById("draft-students-list");

function renderDraftStudents() {
  if (!draftStudentsList) return;
  draftStudentsList.innerHTML = "";
  if (state.draftGroupStudents.length === 0) {
    draftStudentsList.innerHTML =
      '<li class="activity-empty">No students added yet. You can add students now or later.</li>';
    return;
  }
  state.draftGroupStudents.forEach((st, idx) => {
    const li = document.createElement("li");
    li.className = "member-row";
    const info = document.createElement("span");
    info.textContent = `${st.username} (${shortenAddress(st.address)})`;
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn btn-secondary btn-sm";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      state.draftGroupStudents.splice(idx, 1);
      renderDraftStudents();
    });
    li.append(info, removeBtn);
    draftStudentsList.appendChild(li);
  });
}

function showTeacherCreateGroup(show) {
  if (teacherOverviewPanel) teacherOverviewPanel.hidden = show;
  if (teacherCreateGroupScreen) teacherCreateGroupScreen.hidden = !show;
  if (draftStudentError) draftStudentError.hidden = true;
  if (show && el.groupNameInput) el.groupNameInput.focus();
}

if (teacherOpenCreateGroupBtn) {
  teacherOpenCreateGroupBtn.addEventListener("click", () => showTeacherCreateGroup(true));
}
if (teacherBackToGroupsBtn) {
  teacherBackToGroupsBtn.addEventListener("click", () => showTeacherCreateGroup(false));
}
if (teacherCancelCreateBtn) {
  teacherCancelCreateBtn.addEventListener("click", () => {
    state.draftGroupStudents = [];
    renderDraftStudents();
    el.teacherCreateGroupForm?.reset();
    showTeacherCreateGroup(false);
  });
}

if (draftAddStudentBtn) {
  draftAddStudentBtn.addEventListener("click", () => {
    if (draftStudentError) draftStudentError.hidden = true;
    const uname = (draftStudentUsername?.value || "").trim();
    const rawAddr = (draftStudentAddress?.value || "").trim();
    if (!isValidStudentUsername(uname)) {
      if (draftStudentError) {
        draftStudentError.textContent = "Username must be 3–20 characters (letters, numbers, underscores).";
        draftStudentError.hidden = false;
      }
      return;
    }
    if (!ethers.isAddress(rawAddr)) {
      if (draftStudentError) {
        draftStudentError.textContent = "Enter a valid wallet address (0x...).";
        draftStudentError.hidden = false;
      }
      return;
    }
    const checksum = ethers.getAddress(rawAddr);
    const dup = state.draftGroupStudents.some(
      (s) =>
        s.address.toLowerCase() === checksum.toLowerCase() ||
        s.username.toLowerCase() === uname.toLowerCase()
    );
    if (dup) {
      if (draftStudentError) {
        draftStudentError.textContent = "That student username or address is already added.";
        draftStudentError.hidden = false;
      }
      return;
    }
    state.draftGroupStudents.push({ username: uname, address: checksum });
    if (draftStudentUsername) draftStudentUsername.value = "";
    if (draftStudentAddress) draftStudentAddress.value = "";
    renderDraftStudents();
  });
}

el.teacherCreateGroupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (getEffectiveRole(state.account) !== "Teacher") {
    showBanner("Only an approved Teacher can create groups.", "error");
    return;
  }

  const name = el.groupNameInput.value.trim();
  const kind = el.groupKindSelect.value || "Event";
  if (name.length < 2 || name.length > 40) {
    showBanner("Enter a group name between 2 and 40 characters.", "error");
    return;
  }

  const pendingUname = (draftStudentUsername?.value || "").trim();
  const pendingAddr = (draftStudentAddress?.value || "").trim();
  if (pendingUname || pendingAddr) {
    if (!isValidStudentUsername(pendingUname)) {
      if (draftStudentError) {
        draftStudentError.textContent = "Username must be 3–20 characters (letters, numbers, underscores).";
        draftStudentError.hidden = false;
      }
      return;
    }
    if (!ethers.isAddress(pendingAddr)) {
      if (draftStudentError) {
        draftStudentError.textContent = "Enter a valid wallet address (0x...).";
        draftStudentError.hidden = false;
      }
      return;
    }
    const checksumPending = ethers.getAddress(pendingAddr);
    const alreadyAdded = state.draftGroupStudents.some(
      (s) =>
        s.address.toLowerCase() === checksumPending.toLowerCase() ||
        s.username.toLowerCase() === pendingUname.toLowerCase()
    );
    if (!alreadyAdded) {
      state.draftGroupStudents.push({ username: pendingUname, address: checksumPending });
    }
  }

  const roleStore = loadRoleStore();
  const seenAddrs = new Set();
  const memberAddrs = [];
  state.draftGroupStudents.forEach((st) => {
    const key = st.address.toLowerCase();
    if (!seenAddrs.has(key)) {
      seenAddrs.add(key);
      memberAddrs.push(st.address);
    }
    if (!roleStore[key]) {
      roleStore[key] = {
        address: st.address,
        nickname: st.username,
        username: st.username,
        requestedRole: "Student",
        status: "approved",
        viewOnly: true,
        requestedAt: new Date().toISOString(),
      };
    }
  });
  saveRoleStore(roleStore);

  const groups = loadGroupStore();
  groups.push({
    id: `grp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    kind,
    teacherAddress: state.account,
    coordinatorAddress: null,
    members: memberAddrs,
    createdAt: new Date().toISOString(),
  });
  saveGroupStore(groups);

  state.draftGroupStudents = [];
  if (draftStudentUsername) draftStudentUsername.value = "";
  if (draftStudentAddress) draftStudentAddress.value = "";
  if (draftStudentError) draftStudentError.hidden = true;
  renderDraftStudents();
  el.teacherCreateGroupForm.reset();
  showTeacherCreateGroup(false);
  updateRoleUI();
  renderTeacherDashboard();
  showBanner(
    `Created ${kind} group "${name}"${memberAddrs.length ? ` with ${memberAddrs.length} student(s)` : ""}.`,
    "success"
  );
  addActivity(`Created ${kind} group`, name);
});

if (el.teacherSendForm) {
  el.teacherSendForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await sendSimpleTransfer(
      el.teacherRecipientSelect.value,
      el.teacherSendAmount.value,
      "Teacher → Member",
      () => el.teacherSendForm.reset()
    );
  });
}

async function openDistributePanel(group) {
  const card = document.getElementById("teacher-distribute-card");
  const titleEl = document.getElementById("distribute-group-title");
  const subEl = document.getElementById("distribute-group-sub");
  const listEl = document.getElementById("distribute-members-list");
  if (!card || !listEl) return;

  state.activeDistributeGroupId = group.id;
  if (titleEl) titleEl.textContent = `Distribute to ${group.name}`;
  if (subEl) subEl.textContent = `Purpose: ${group.kind} • ${(group.members || []).length} member(s)`;
  card.hidden = false;

  const members = group.members || [];
  listEl.innerHTML = "";
  if (members.length === 0) {
    listEl.innerHTML = '<li class="activity-empty">No students in this group yet.</li>';
    return;
  }
  const balances = await fetchLiveBalances(members);
  members.forEach((addr) => {
    const li = document.createElement("li");
    li.className = "member-row";
    const left = document.createElement("span");
    left.style.display = "inline-flex";
    left.style.alignItems = "center";
    left.style.gap = "0.45rem";
    const labelSpan = document.createElement("span");
    labelSpan.textContent = `${getNickname(addr)} (${shortenAddress(addr)})`;
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-chip-btn";
    copyBtn.innerHTML = COPY_ICON_SVG;
    copyBtn.setAttribute("aria-label", `Copy address ${shortenAddress(addr)}`);
    copyBtn.title = "Copy address";
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(addr);
        flashCopyIcon(copyBtn);
      } catch {
        showBanner(`Address: ${addr}`, "info");
      }
    });
    left.append(labelSpan, copyBtn);
    const right = document.createElement("span");
    right.className = "btn-row";
    const bal = document.createElement("strong");
    bal.textContent = balances[addr.toLowerCase()] || "—";
    const sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "btn btn-primary btn-sm";
    sendBtn.textContent = "Send";
    sendBtn.addEventListener("click", async () => {
      const amt = (document.getElementById("distribute-amount-input")?.value || "").trim();
      if (!amt || Number(amt) <= 0) {
        showBanner("Enter a positive CRS amount first.", "warning");
        document.getElementById("distribute-amount-input")?.focus();
        return;
      }
      await sendSimpleTransfer(addr, amt, `Group reward (${group.name})`, () => openDistributePanel(group));
    });
    right.append(bal, sendBtn);
    li.append(left, right);
    listEl.appendChild(li);
  });
}

const distributeCloseBtn = document.getElementById("distribute-close-btn");
if (distributeCloseBtn) {
  distributeCloseBtn.addEventListener("click", () => {
    const card = document.getElementById("teacher-distribute-card");
    if (card) card.hidden = true;
    state.activeDistributeGroupId = null;
  });
}

const distributeAllForm = document.getElementById("distribute-all-form");
if (distributeAllForm) {
  distributeAllForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const amt = (document.getElementById("distribute-amount-input")?.value || "").trim();
    if (!amt || Number(amt) <= 0) {
      showBanner("Enter a positive CRS amount.", "warning");
      return;
    }
    const group = loadGroupStore().find((g) => g.id === state.activeDistributeGroupId);
    if (!group || !group.members || group.members.length === 0) {
      showBanner("No students in this group to send tokens to.", "warning");
      return;
    }
    for (const addr of group.members) {
      await sendSimpleTransfer(addr, amt, `Group reward (${group.name})`);
    }
    await openDistributePanel(group);
  });
}

el.coordGroupSelect.addEventListener("change", () => {
  const groups = getCoordinatedGroups(state.account);
  refreshCoordLimitAndStudents(groups);
});

el.coordSendForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateNetworkAndContract()) return;

  const groups = getCoordinatedGroups(state.account);
  const group = groups.find((g) => g.id === el.coordGroupSelect.value) || groups[0];
  if (!group) {
    showBanner("You are not assigned as coordinator of any group.", "warning");
    return;
  }

  const studentAddr = el.coordStudentSelect.value;
  const addrErr = validateAddress(studentAddr, "Student address");
  if (addrErr) {
    showBanner(addrErr, "error");
    return;
  }

  const parsed = parsePositiveAmount(el.coordAmountInput.value, "Amount");
  if (parsed.error) {
    showBanner(parsed.error, "error");
    return;
  }

  const amountDisplay = el.coordAmountInput.value.trim();
  await executeTransaction({
    pendingLabel: `Giving ${amountDisplay} ${state.symbol} to ${getNickname(studentAddr)}`,
    allowCoordinatorSpend: true,
    sendFn: () => state.contract.transferFrom(group.teacherAddress, studentAddr, parsed.value),
    onConfirmed: async (txHash) => {
      renderTxBanner(
        "confirmed",
        `Sent ${amountDisplay} ${state.symbol} from ${getNickname(group.teacherAddress)} to ${getNickname(studentAddr)}.`,
        txHash
      );
      addActivity(
        `Coordinator gave ${amountDisplay} ${state.symbol}`,
        `${group.teacherAddress} → ${studentAddr}`,
        txHash
      );
      el.coordAmountInput.value = "";
    },
  });
});

el.studentSendForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  await sendSimpleTransfer(
    el.studentRecipientInput.value.trim(),
    el.studentAmountInput.value,
    "Student transfer",
    () => el.studentSendForm.reset()
  );
});

el.exportRolesBtn.addEventListener("click", () => {
  if (!state.chainId || !state.contractAddress) {
    showBanner("Connect to a valid chain and contract before exporting roles.", "warning");
    return;
  }

  const safeEntries = {};
  for (const [k, v] of Object.entries(loadRoleStore())) {
    if (!v || !ethers.isAddress(v.address || k)) continue;
    const addr = v.address || k;
    const uname = getEntryUsername(v);
    safeEntries[addr.toLowerCase()] = {
      address: addr,
      nickname: uname,
      username: uname,
      requestedRole: v.requestedRole,
      status: v.status,
      viewOnly: Boolean(v.viewOnly),
      requestedAt: v.requestedAt,
      ...(v.decidedAt ? { decidedAt: v.decidedAt } : {}),
      ...(v.decidedBy ? { decidedBy: v.decidedBy } : {}),
      ...(v.signature ? { signature: v.signature } : {}),
      ...(v.message ? { message: v.message } : {}),
    };
  }

  const payload = {
    chainId: state.chainId,
    contractAddress: state.contractAddress,
    exportedAt: new Date().toISOString(),
    note: "Prototype UI-only roles & groups (no private keys)",
    entries: safeEntries,
    groups: loadGroupStore(),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `crs-roles-${state.chainId}-${shortenAddress(state.contractAddress)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  addActivity("Exported role & group JSON", `Chain ${state.chainId}`);
});

el.importRolesInput.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;

  if (!state.chainId || !state.contractAddress) {
    showBanner("Connect to a valid chain and contract before importing roles.", "warning");
    return;
  }

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const entries = parsed?.entries;
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) {
      showBanner("Invalid role JSON format: missing entries object.", "error");
      return;
    }

    const sanitized = {};
    const seenUsernames = new Set();
    for (const [k, v] of Object.entries(entries)) {
      const addr = v?.address || k;
      const uname = getEntryUsername(v);
      if (
        !v ||
        !ethers.isAddress(addr) ||
        !uname ||
        uname.length < 2 ||
        uname.length > 32 ||
        (v.requestedRole !== "Teacher" && v.requestedRole !== "Student") ||
        (v.status !== "pending" && v.status !== "approved" && v.status !== "rejected")
      ) {
        continue;
      }
      const lowerName = uname.toLowerCase();
      if (seenUsernames.has(lowerName)) {
        showBanner(
          `Import rejected: duplicate username "${uname}" found. Usernames must be unique.`,
          "error"
        );
        return;
      }
      seenUsernames.add(lowerName);
      sanitized[addr.toLowerCase()] = {
        address: addr,
        nickname: uname,
        username: uname,
        requestedRole: v.requestedRole,
        status: v.status,
        viewOnly: Boolean(v.viewOnly),
        requestedAt: v.requestedAt || new Date().toISOString(),
        ...(v.decidedAt ? { decidedAt: v.decidedAt } : {}),
        ...(v.decidedBy ? { decidedBy: v.decidedBy } : {}),
        ...(v.signature ? { signature: v.signature } : {}),
        ...(v.message ? { message: v.message } : {}),
      };
    }

    if (Object.keys(sanitized).length === 0) {
      showBanner("Invalid role JSON: no valid profile entries found.", "error");
      return;
    }

    saveRoleStore(sanitized);

    let importedGroups = 0;
    if (Array.isArray(parsed?.groups)) {
      const validGroups = parsed.groups.filter(
        (g) =>
          g &&
          typeof g.id === "string" &&
          typeof g.name === "string" &&
          ethers.isAddress(g.teacherAddress)
      );
      saveGroupStore(validGroups);
      importedGroups = validGroups.length;
    }

    updateRoleUI();
    showBanner(
      `Imported ${Object.keys(sanitized).length} role entries and ${importedGroups} groups for chain ${state.chainId}.`,
      "success"
    );
    addActivity(
      "Imported role JSON",
      `${Object.keys(sanitized).length} roles, ${importedGroups} groups`
    );
  } catch {
    showBanner("Failed to parse imported JSON file.", "error");
  }
});

function setStudentRegError(msg) {
  if (!msg) {
    el.studentRegError.hidden = true;
    el.studentRegNickname.classList.remove("is-error");
    return;
  }
  el.studentRegError.textContent = msg;
  el.studentRegError.hidden = false;
  el.studentRegNickname.classList.add("is-error");
}

el.studentRegisterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setStudentRegError("");
  const username = el.studentRegNickname.value.trim();

  if (!username) {
    setStudentRegError("Username is required.");
    return;
  }
  if (username.length < 3 || username.length > 20) {
    setStudentRegError("Username must be 3–20 characters.");
    return;
  }
  if (!isValidStudentUsername(username)) {
    setStudentRegError("Use only letters, numbers, and underscores.");
    return;
  }

  const { targetChainId, chainEntry, storageKey, store } = getStudentRoleStoreContext();
  if (!chainEntry || !chainEntry.address) {
    setStudentRegError("No deployed contract found in config.js for this network.");
    return;
  }

  const duplicate = Object.values(store).some(
    (e) => e && getEntryUsername(e).toLowerCase() === username.toLowerCase()
  );
  if (duplicate) {
    setStudentRegError("Username already taken");
    return;
  }

  // Generate view-only address — never store randomWallet.privateKey
  const randomWallet = ethers.Wallet.createRandom();
  const viewOnlyAddress = randomWallet.address;

  store[viewOnlyAddress.toLowerCase()] = {
    address: viewOnlyAddress,
    nickname: username,
    username,
    requestedRole: "Student",
    status: "approved",
    viewOnly: true,
    requestedAt: new Date().toISOString(),
  };
  localStorage.setItem(storageKey, JSON.stringify(store));

  const profile = {
    address: viewOnlyAddress,
    nickname: username,
    chainId: targetChainId,
    contractAddress: chainEntry.address,
  };
  localStorage.setItem("crs_active_view_student", JSON.stringify(profile));
  state.viewOnlyStudent = profile;
  state.chainId = targetChainId;
  state.contractAddress = chainEntry.address;

  el.studentRegisterForm.reset();
  if (el.forgotUsernameNote && el.forgotUsernameBtn) {
    el.forgotUsernameNote.hidden = true;
    el.forgotUsernameBtn.setAttribute("aria-expanded", "false");
  }
  syncStudentLoginState();
  el.createdNicknameDisplay.textContent = username;
  el.createdAddressDisplay.textContent = viewOnlyAddress;
  el.preloginChoices.hidden = true;
  el.studentRegisterScreen.hidden = true;
  el.studentCreatedScreen.hidden = false;
  addActivity(`Student registered`, `${username} • ${viewOnlyAddress}`);
});

el.studentRegNickname.addEventListener("input", () => {
  setStudentRegError("");
  updateStudentAvailabilityHint(el.studentRegNickname.value);
  if (el.forgotUsernameNote && el.forgotUsernameBtn) {
    el.forgotUsernameNote.hidden = true;
    el.forgotUsernameBtn.setAttribute("aria-expanded", "false");
  }
  syncStudentLoginState();
});

el.authTabStudent.addEventListener("click", () => {
  el.authTabStudent.classList.add("active");
  el.authTabStaff.classList.remove("active");
  el.studentSigninPanel.hidden = false;
  el.staffLoginCard.hidden = true;
});

el.authTabStaff.addEventListener("click", () => {
  el.authTabStaff.classList.add("active");
  el.authTabStudent.classList.remove("active");
  el.staffLoginCard.hidden = false;
  el.studentSigninPanel.hidden = true;
});

el.gotoStudentRegisterBtn.addEventListener("click", () => {
  setStudentRegError("");
  setStudentLoginError("");
  setStudentRestoreErrors("", "");
  if (el.studentAvailabilityStatus) el.studentAvailabilityStatus.hidden = true;
  if (el.studentLoginMode) el.studentLoginMode.hidden = true;
  if (el.studentRestoreScreen) el.studentRestoreScreen.hidden = true;
  el.studentRegisterScreen.hidden = false;
  if (el.studentCardHeading) el.studentCardHeading.textContent = "Create a student profile";
  if (el.studentCardSub) el.studentCardSub.textContent = "Choose a unique username to get started.";
  if (el.forgotUsernameNote && el.forgotUsernameBtn) {
    el.forgotUsernameNote.hidden = true;
    el.forgotUsernameBtn.setAttribute("aria-expanded", "false");
  }
  syncStudentLoginState();
  el.studentRegNickname.focus();
});

if (el.gotoStudentRestoreBtn) {
  el.gotoStudentRestoreBtn.addEventListener("click", () => {
    setStudentRegError("");
    setStudentLoginError("");
    setStudentRestoreErrors("", "");
    if (el.forgotUsernameNote && el.forgotUsernameBtn) {
      el.forgotUsernameNote.hidden = true;
      el.forgotUsernameBtn.setAttribute("aria-expanded", "false");
    }
    if (el.studentLoginMode) el.studentLoginMode.hidden = true;
    el.studentRegisterScreen.hidden = true;
    if (el.studentRestoreScreen) el.studentRestoreScreen.hidden = false;
    if (el.studentCardHeading) el.studentCardHeading.textContent = "Restore student account";
    if (el.studentCardSub) el.studentCardSub.textContent = "Open your view-only profile with your saved address.";
    syncStudentLoginState();
    if (el.studentRestoreUsername) el.studentRestoreUsername.focus();
  });
}

if (el.backFromRestoreBtn) {
  el.backFromRestoreBtn.addEventListener("click", () => {
    setStudentRestoreErrors("", "");
    if (el.studentRestoreScreen) el.studentRestoreScreen.hidden = true;
    if (el.studentLoginMode) el.studentLoginMode.hidden = false;
    if (el.studentCardHeading) el.studentCardHeading.textContent = "Student";
    if (el.studentCardSub) el.studentCardSub.textContent = "Track your balance and see group activity.";
    syncStudentLoginState();
    if (el.studentLoginUsername) el.studentLoginUsername.focus();
  });
}

if (el.studentRestoreUsername) {
  el.studentRestoreUsername.addEventListener("input", () => {
    setStudentRestoreErrors("", el.studentRestoreAddressError?.hidden ? "" : el.studentRestoreAddressError.textContent);
  });
}

if (el.studentRestoreAddress) {
  el.studentRestoreAddress.addEventListener("input", () => {
    setStudentRestoreErrors(el.studentRestoreUsernameError?.hidden ? "" : el.studentRestoreUsernameError.textContent, "");
  });
}

if (el.studentRestoreForm) {
  el.studentRestoreForm.addEventListener("submit", (event) => {
    event.preventDefault();
    setStudentRestoreErrors("", "");

    const username = (el.studentRestoreUsername?.value || "").trim();
    const rawAddr = (el.studentRestoreAddress?.value || "").trim();

    let usernameErr = "";
    let addrErr = "";

    if (!username) {
      usernameErr = "Username is required.";
    } else if (username.length < 3 || username.length > 20) {
      usernameErr = "Username must be 3–20 characters.";
    } else if (!isValidStudentUsername(username)) {
      usernameErr = "Use only letters, numbers, and underscores.";
    }

    if (!rawAddr) {
      addrErr = "Wallet address is required.";
    } else if (!ethers.isAddress(rawAddr)) {
      addrErr = "Enter a valid wallet address (0x...).";
    }

    if (usernameErr || addrErr) {
      setStudentRestoreErrors(usernameErr, addrErr);
      return;
    }

    const { targetChainId, chainEntry, storageKey, store } = getStudentRoleStoreContext();
    if (!chainEntry || !chainEntry.address || !storageKey) {
      setStudentRestoreErrors("No deployed contract found in config.js for this network.", "");
      return;
    }

    const checksumAddr = ethers.getAddress(rawAddr);
    const normalizedLower = checksumAddr.toLowerCase();

    const usedByOther = Object.values(store).some(
      (e) =>
        e &&
        e.address &&
        getEntryUsername(e).toLowerCase() === username.toLowerCase() &&
        e.address.toLowerCase() !== normalizedLower
    );
    if (usedByOther) {
      setStudentRestoreErrors("Username already used on this device", "");
      return;
    }

    const existing = store[normalizedLower];
    const entry = {
      address: checksumAddr,
      nickname: username,
      username,
      requestedRole: "Student",
      status: "approved",
      viewOnly: true,
      requestedAt: existing?.requestedAt || new Date().toISOString(),
    };
    store[normalizedLower] = entry;
    localStorage.setItem(storageKey, JSON.stringify(store));

    el.studentRestoreForm.reset();
    if (el.studentRestoreScreen) el.studentRestoreScreen.hidden = true;
    if (el.studentLoginMode) el.studentLoginMode.hidden = false;
    openViewOnlyStudentProfile(entry, targetChainId, chainEntry.address);
    addActivity("Student account restored (view-only)", `${username} • ${checksumAddr}`);
  });
}

el.backToLoginBtn.addEventListener("click", () => {
  setStudentRegError("");
  if (el.studentAvailabilityStatus) el.studentAvailabilityStatus.hidden = true;
  el.studentRegisterScreen.hidden = true;
  if (el.studentLoginMode) el.studentLoginMode.hidden = false;
  if (el.studentCardHeading) el.studentCardHeading.textContent = "Student";
  if (el.studentCardSub) el.studentCardSub.textContent = "Track your balance and see group activity.";
  if (el.forgotUsernameNote && el.forgotUsernameBtn) {
    el.forgotUsernameNote.hidden = true;
    el.forgotUsernameBtn.setAttribute("aria-expanded", "false");
  }
  syncStudentLoginState();
  if (el.studentLoginUsername) el.studentLoginUsername.focus();
});

if (el.studentLoginUsername) {
  el.studentLoginUsername.addEventListener("input", () => {
    setStudentLoginError("", el.studentLoginAddressError?.hidden ? "" : el.studentLoginAddressError.textContent);
    if (el.forgotUsernameNote && el.forgotUsernameBtn) {
      el.forgotUsernameNote.hidden = true;
      el.forgotUsernameBtn.setAttribute("aria-expanded", "false");
    }
    syncStudentLoginState();
  });
}

if (el.studentLoginAddress) {
  el.studentLoginAddress.addEventListener("input", () => {
    setStudentLoginError(el.studentLoginError?.hidden ? "" : el.studentLoginError.textContent, "");
    syncStudentLoginState();
  });
}

if (el.studentCollisionNewUsername) {
  el.studentCollisionNewUsername.addEventListener("input", () => {
    setStudentCollisionError("");
  });
}

if (el.forgotUsernameBtn && el.forgotUsernameNote) {
  el.forgotUsernameBtn.addEventListener("click", (event) => {
    event.preventDefault();
    const willShow = el.forgotUsernameNote.hidden;
    el.forgotUsernameNote.hidden = !willShow;
    el.forgotUsernameBtn.setAttribute("aria-expanded", String(willShow));
  });
}

if (el.teacherStudentSearch) {
  el.teacherStudentSearch.addEventListener("input", () => {
    if (!state.account) return;
    const groups = loadGroupStore().filter(
      (g) => g.teacherAddress.toLowerCase() === state.account.toLowerCase()
    );
    renderTeacherStudentDirectory(groups);
  });
}

el.createdCopyBtn.addEventListener("click", async () => {
  const addr = state.viewOnlyStudent?.address;
  if (!addr) return;
  try {
    await navigator.clipboard.writeText(addr);
    flashCopyIcon(el.createdCopyBtn);
  } catch {
    showBanner(`Address: ${addr}`, "info");
  }
});

el.continueStudentDashboardBtn.addEventListener("click", () => {
  el.studentCreatedScreen.hidden = true;
  updateRoleUI();
  switchView("student");
});

el.returnToStudentBtn.addEventListener("click", () => {
  resetSession("");
});

el.profileCopyBtn.addEventListener("click", async () => {
  const addr = state.account || state.viewOnlyStudent?.address;
  if (!addr) return;
  try {
    await navigator.clipboard.writeText(addr);
    flashCopyIcon(el.profileCopyBtn);
  } catch {
    showBanner(`Address: ${addr}`, "info");
  }
});

el.notFoundHomeBtn.addEventListener("click", () => {
  const role = state.account ? getEffectiveRole(state.account) : "Student";
  switchView(role === "Teacher" ? "teacher" : role === "Student" ? "student" : "dashboard");
});

if (el.studentMetamaskBtn) {
  el.studentMetamaskBtn.addEventListener("click", async () => {
    el.roleChoice.value = "Student";
    await connectWallet(false);
  });
}

if (el.staffConnectBtn) {
  el.staffConnectBtn.addEventListener("click", async () => {
    setStaffLoginError("");
    await connectWallet(false);
  });
}

if (el.staffLoginForm) {
  el.staffLoginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStaffLoginError("");
    const rawName = (el.staffLoginName?.value || "").trim();
    const rawAddr = (el.staffLoginAddress?.value || "").trim();
    if (!rawAddr || !ethers.isAddress(rawAddr)) {
      setStaffLoginError("Enter a valid wallet address (0x...).");
      return;
    }
    await connectWallet(false);
    if (!state.account) return;
    if (state.account.toLowerCase() !== rawAddr.toLowerCase()) {
      const mismatch = `Connected MetaMask account (${shortenAddress(state.account)}) does not match ${shortenAddress(rawAddr)}.`;
      resetSession(mismatch);
      setStaffLoginError(mismatch);
      return;
    }
    if (rawName && getEffectiveRole(state.account) === "Unregistered" && el.roleNickname) {
      el.roleNickname.value = rawName;
    }
  });
}

if (el.topbarLogoutBtn) {
  el.topbarLogoutBtn.addEventListener("click", () => {
    resetSession("Signed out.");
  });
}

if (el.profileMenuBtn && el.profileDropdown) {
  el.profileMenuBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const willOpen = el.profileDropdown.hidden;
    el.profileDropdown.hidden = !willOpen;
    el.profileMenuBtn.setAttribute("aria-expanded", String(willOpen));
  });

  document.addEventListener("click", (event) => {
    if (!el.profileDropdown.hidden && el.profileMenuWrap && !el.profileMenuWrap.contains(event.target)) {
      closeProfileDropdown();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !el.profileDropdown.hidden) {
      closeProfileDropdown();
      el.profileMenuBtn.focus();
    }
  });
}

if (el.pmCopyBtn) {
  el.pmCopyBtn.addEventListener("click", async (event) => {
    event.stopPropagation();
    const addr = state.account || state.viewOnlyStudent?.address;
    if (!addr) return;
    try {
      await navigator.clipboard.writeText(addr);
      flashCopyIcon(el.pmCopyBtn);
    } catch {
      showBanner(`Address: ${addr}`, "info");
    }
  });
}

if (el.staffTeacherBtn) {
  el.staffTeacherBtn.addEventListener("click", async () => {
    await connectWallet(false);
    if (state.account && isAdminAccount(state.account)) {
      showBanner("Connected wallet is Admin (deployer). Opened Admin overview.", "info");
    }
  });
}

if (el.staffAdminBtn) {
  el.staffAdminBtn.addEventListener("click", async () => {
    await connectWallet(false);
    if (state.account && !isAdminAccount(state.account)) {
      showBanner("Connected wallet is not the deployer Admin address in config.js.", "warning");
    }
  });
}

if (el.teacherGotoIssueBtn) {
  el.teacherGotoIssueBtn.addEventListener("click", () => {
    switchView("issue");
  });
}

if (el.adminKpiPendingCard) {
  el.adminKpiPendingCard.addEventListener("click", () => {
    switchView("requests");
  });
}

const issueLookupForm = document.getElementById("issue-lookup-form");
const issueLookupAddress = document.getElementById("issue-lookup-address");
const issueLookupResult = document.getElementById("issue-lookup-result");
if (issueLookupForm && issueLookupAddress && issueLookupResult) {
  issueLookupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const target = issueLookupAddress.value.trim();
    if (!target || !ethers.isAddress(target)) {
      issueLookupResult.textContent = "Enter a valid wallet address (0x...).";
      issueLookupResult.hidden = false;
      return;
    }
    if (!state.contract) {
      issueLookupResult.textContent = "Connect to a supported network to check balances.";
      issueLookupResult.hidden = false;
      return;
    }
    issueLookupResult.textContent = "Checking balance...";
    issueLookupResult.hidden = false;
    try {
      const bal = await state.contract.balanceOf(target);
      issueLookupResult.textContent = `${shortenAddress(target)} — ${ethers.formatUnits(bal, state.decimals)} ${state.symbol}`;
    } catch {
      issueLookupResult.textContent = "Unable to read balance for that address.";
    }
  });
}

document.querySelectorAll("[data-admin-amount]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (el.adminTeacherAmount) {
      el.adminTeacherAmount.value = btn.getAttribute("data-admin-amount") || "";
      el.adminTeacherAmount.focus();
    }
  });
});

if (el.studentScrollHistoryBtn) {
  el.studentScrollHistoryBtn.addEventListener("click", () => {
    switchView("student-history");
  });
}

if (el.notFoundLoginBtn) {
  el.notFoundLoginBtn.addEventListener("click", () => {
    resetSession("");
  });
}

el.studentRefreshBtn.addEventListener("click", () => {
  renderStudentDashboard();
});

if (el.studentCopyBtn) {
  el.studentCopyBtn.addEventListener("click", async () => {
    const activeAddress = state.account || state.viewOnlyStudent?.address;
    if (!activeAddress) return;
    try {
      await navigator.clipboard.writeText(activeAddress);
      flashCopyIcon(el.studentCopyBtn);
    } catch {
      showBanner(`Address: ${activeAddress}`, "info");
    }
  });
}

if (el.staffCreateAccountBtn) {
  el.staffCreateAccountBtn.addEventListener("click", () => {
    setStaffLoginError("");
    if (el.staffLoginMode) el.staffLoginMode.hidden = true;
    if (el.staffCreateScreen) el.staffCreateScreen.hidden = false;
    if (el.staffCardHeading) el.staffCardHeading.textContent = "Create staff account";
    if (el.staffCardSub) el.staffCardSub.textContent = "Request Teacher access with your MetaMask address.";
    if (el.staffCreateName) el.staffCreateName.focus();
  });
}

if (el.backToStaffLoginBtn) {
  el.backToStaffLoginBtn.addEventListener("click", () => {
    setStaffLoginError("");
    if (el.staffCreateScreen) el.staffCreateScreen.hidden = true;
    if (el.staffLoginMode) el.staffLoginMode.hidden = false;
    if (el.staffCardHeading) el.staffCardHeading.textContent = "Staff";
    if (el.staffCardSub) el.staffCardSub.textContent = "Teachers and admins sign in with MetaMask.";
  });
}

if (el.staffFillMetamaskBtn) {
  el.staffFillMetamaskBtn.addEventListener("click", async () => {
    setStaffLoginError("");
    if (!window.ethereum) {
      setStaffLoginError("MetaMask is not installed.", true);
      return;
    }
    try {
      await window.ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      if (accounts && accounts[0]) {
        const addr = ethers.getAddress(accounts[0]);
        if (el.staffCreateAddress) el.staffCreateAddress.value = addr;
        if (el.staffCreateAddressPreview) {
          el.staffCreateAddressPreview.textContent = `Selected MetaMask: ${shortenAddress(addr)}`;
        }
      }
    } catch (err) {
      setStaffLoginError(formatTxError(err));
    }
  });
}

if (el.staffCreateForm) {
  el.staffCreateForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStaffLoginError("");

    const name = (el.staffCreateName?.value || "").trim();

    if (name.length < 2 || name.length > 32) {
      setStaffLoginError("Enter a name between 2 and 32 characters.");
      return;
    }
    if (!/^[a-zA-Z0-9 _-]+$/.test(name)) {
      setStaffLoginError("Use only letters, numbers, spaces, hyphens, or underscores.");
      return;
    }
    if (!window.ethereum) {
      setStaffLoginError("MetaMask is not installed.", true);
      showBanner("MetaMask is not installed.", "error");
      return;
    }

    try {
      let account = (el.staffCreateAddress?.value || "").trim();
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      if (!accounts || !accounts[0]) {
        showBanner("No MetaMask account authorized.", "warning");
        return;
      }
      account = ethers.getAddress(accounts[0]);
      if (el.staffCreateAddress) el.staffCreateAddress.value = account;
      if (el.staffCreateAddressPreview) {
        el.staffCreateAddressPreview.textContent = `Selected MetaMask: ${shortenAddress(account)}`;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      const chainId = network.chainId.toString();
      const chainEntry = CRS_CONFIG[chainId];
      if (!chainEntry || !chainEntry.address) {
        const msg = `Unsupported network (Chain ${chainId}). Switch to Hardhat Local (31337) or Sepolia (11155111).`;
        setStaffLoginError(msg);
        showBanner(msg, "warning");
        return;
      }

      const lowerAddr = account.toLowerCase();
      const storageKey = `crs_roles_${chainId}_${chainEntry.address.toLowerCase()}`;
      let existingStore = {};
      try {
        existingStore = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
      } catch {
        existingStore = {};
      }

      if (chainEntry.deployer && chainEntry.deployer.toLowerCase() === lowerAddr) {
        showBanner("Account already exists (Admin). Please sign in.", "warning");
        return;
      }
      const isCfgTeacher = Array.isArray(chainEntry.teachers) &&
        chainEntry.teachers.some((a) => a && a.toLowerCase() === lowerAddr);
      const existingEntry =
        existingStore[lowerAddr] ||
        Object.values(existingStore).find((e) => e && e.address && e.address.toLowerCase() === lowerAddr);
      if (isCfgTeacher || (existingEntry?.status === "approved" && existingEntry?.requestedRole === "Teacher")) {
        const msg = `Account already exists as Teacher (${getEntryUsername(existingEntry) || shortenAddress(account)}). One MetaMask account cannot create another teacher.`;
        setStaffLoginError(msg);
        showBanner(msg, "warning");
        return;
      }
      if (existingEntry?.status === "pending") {
        const msg = `Account already exists (${getEntryUsername(existingEntry) || shortenAddress(account)}). Your request is waiting for Admin approval.`;
        setStaffLoginError(msg);
        showBanner(msg, "info");
        return;
      }
      if (existingEntry?.status === "approved" && existingEntry?.requestedRole === "Student") {
        const msg = `Account already exists as Student (${getEntryUsername(existingEntry) || shortenAddress(account)}). One wallet cannot create another account.`;
        setStaffLoginError(msg);
        showBanner(msg, "warning");
        return;
      }
      if (existingEntry?.status === "rejected") {
        const msg = `This MetaMask account already has a rejected request (${getEntryUsername(existingEntry) || shortenAddress(account)}). Ask Admin to review it.`;
        setStaffLoginError(msg);
        showBanner(msg, "warning");
        return;
      }

      const dupName = Object.values(existingStore).some(
        (e) =>
          e &&
          e.address &&
          e.address.toLowerCase() !== lowerAddr &&
          getEntryUsername(e).toLowerCase() === name.toLowerCase()
      );
      if (dupName) {
        const msg = "That name is already in use. Please choose another.";
        setStaffLoginError(msg);
        showBanner(msg, "warning");
        return;
      }

      const requestedAt = new Date().toISOString();
      const message =
        `Campus Reward System Role Request (UI-Only)\n` +
        `Chain ID: ${chainId}\n` +
        `Contract: ${chainEntry.address}\n` +
        `Wallet: ${account}\n` +
        `Nickname: ${name}\n` +
        `Requested Role: Teacher\n` +
        `Timestamp: ${requestedAt}`;

      const signer = await provider.getSigner(account);
      showBanner("Sign the Teacher role request in MetaMask...", "info");
      const signature = await signer.signMessage(message);
      const recovered = ethers.verifyMessage(message, signature);
      if (recovered.toLowerCase() !== lowerAddr) {
        setStaffLoginError("Signature verification failed for the active MetaMask account.");
        showBanner("Signature verification failed.", "error");
        return;
      }

      existingStore[lowerAddr] = {
        address: account,
        nickname: name,
        username: name,
        requestedRole: "Teacher",
        status: "pending",
        signature,
        message,
        requestedAt,
      };
      localStorage.setItem(storageKey, JSON.stringify(existingStore));

      el.staffCreateForm.reset();
      if (el.staffCreateAddress) el.staffCreateAddress.value = "";
      if (el.staffCreateAddressPreview) {
        el.staffCreateAddressPreview.textContent = "Connects your active MetaMask account automatically.";
      }
      if (el.staffCreateScreen) el.staffCreateScreen.hidden = true;
      if (el.staffLoginMode) el.staffLoginMode.hidden = false;
      if (el.staffCardHeading) el.staffCardHeading.textContent = "Staff";
      if (el.staffCardSub) el.staffCardSub.textContent = "Teachers and admins sign in with MetaMask.";
      showBanner("Request sent to Admin. You will be notified once approved.", "success");
      addActivity("Role requested: Teacher", `Name "${name}" • Pending Admin approval`);
    } catch (err) {
      const formatted = formatTxError(err);
      setStaffLoginError(formatted);
      showBanner(formatted, "error");
    }
  });
}

if (el.studentLoginForm) {
  el.studentLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    setStudentLoginError("", "");

    const username = (el.studentLoginUsername?.value || "").trim();
    const rawAddr = (el.studentLoginAddress?.value || "").trim();

    let usernameErr = "";
    let addrErr = "";

    if (!username) {
      usernameErr = "Username is required.";
    } else if (username.length < 3 || username.length > 20) {
      usernameErr = "Username must be 3–20 characters.";
    } else if (!isValidStudentUsername(username)) {
      usernameErr = "Use only letters, numbers, and underscores.";
    }

    if (!rawAddr) {
      addrErr = "Wallet address is required.";
    } else if (!ethers.isAddress(rawAddr)) {
      addrErr = "Enter a valid wallet address (0x...).";
    }

    if (usernameErr || addrErr) {
      setStudentLoginError(usernameErr, addrErr);
      return;
    }

    const { targetChainId, chainEntry, storageKey, store } = getStudentRoleStoreContext();
    if (!chainEntry || !chainEntry.address || !storageKey) {
      setStudentLoginError("No deployed contract found in config.js for this network.", "");
      return;
    }

    const checksumAddr = ethers.getAddress(rawAddr);
    const normalizedLower = checksumAddr.toLowerCase();

    const usedByOther = Object.values(store).some(
      (e) =>
        e &&
        e.address &&
        getEntryUsername(e).toLowerCase() === username.toLowerCase() &&
        e.address.toLowerCase() !== normalizedLower
    );
    if (usedByOther) {
      setStudentLoginError("Username already used on this device", "");
      return;
    }

    const existing = store[normalizedLower];
    const entry = {
      address: checksumAddr,
      nickname: username,
      username,
      requestedRole: "Student",
      status: "approved",
      viewOnly: true,
      requestedAt: existing?.requestedAt || new Date().toISOString(),
    };
    store[normalizedLower] = entry;
    localStorage.setItem(storageKey, JSON.stringify(store));

    el.studentLoginForm.reset();
    syncStudentLoginState();
    openViewOnlyStudentProfile(entry, targetChainId, chainEntry.address);
    addActivity("Student signed in (view-only)", `${username} • ${checksumAddr}`);
  });
}

if (el.studentCollisionSaveBtn) {
  el.studentCollisionSaveBtn.addEventListener("click", () => {
    setStudentCollisionError("");
    const targetAddr = el.studentCollisionSelect?.value;
    const newUsername = (el.studentCollisionNewUsername?.value || "").trim();

    if (!newUsername) {
      setStudentCollisionError("Username is required.");
      return;
    }
    if (newUsername.length < 3 || newUsername.length > 20) {
      setStudentCollisionError("Username must be 3–20 characters.");
      return;
    }
    if (!isValidStudentUsername(newUsername)) {
      setStudentCollisionError("Use only letters, numbers, and underscores.");
      return;
    }

    const { targetChainId, chainEntry, storageKey, store } = getStudentRoleStoreContext();
    if (!chainEntry || !storageKey || !targetAddr || !store[targetAddr.toLowerCase()]) {
      setStudentCollisionError("Profile could not be updated.");
      return;
    }

    const taken = Object.values(store).some(
      (e) =>
        e &&
        e.address &&
        getEntryUsername(e).toLowerCase() === newUsername.toLowerCase()
    );
    if (taken) {
      setStudentCollisionError("Username already taken");
      return;
    }

    const entry = store[targetAddr.toLowerCase()];
    entry.nickname = newUsername;
    entry.username = newUsername;
    localStorage.setItem(storageKey, JSON.stringify(store));
    openViewOnlyStudentProfile(entry, targetChainId, chainEntry.address);
  });
}

el.pendingLogoutBtn.addEventListener("click", () => {
  resetSession("Logged out.");
});

if (el.studentExitBtn) {
  el.studentExitBtn.addEventListener("click", () => {
    resetSession("Signed out.");
  });
}

el.checkStatusBtn.addEventListener("click", () => {
  updateRoleUI();
  const role = getEffectiveRole(state.account);
  if (role === "Teacher") {
    showBanner("Approved as Teacher! Opening Teacher dashboard.", "success");
    switchView("teacher");
  } else if (role === "Student") {
    showBanner("Approved as Student!", "success");
    switchView("student");
  } else {
    showBanner("Still waiting for admin approval.", "info");
  }
});

window.addEventListener("hashchange", () => {
  const hashView = window.location.hash.replace(/^#/, "").replace(/^view-/, "");
  if (!hashView) return;
  if (VIEW_TITLES[hashView]) {
    switchView(hashView);
  } else if (state.account || state.viewOnlyStudent) {
    el.views.forEach((section) => {
      const active = section.id === "view-not-found";
      section.hidden = !active;
      section.classList.toggle("active", active);
    });
    el.pageHeading.textContent = "Page not found";
  } else {
    switchView("roles");
  }
});

window.addEventListener("focus", async () => {
  if (!window.ethereum || !state.account) return;
  try {
    const accounts = await window.ethereum.request({ method: "eth_accounts" });
    if (!accounts || accounts.length === 0) {
      resetSession("Logged out: MetaMask account disconnected.");
    } else if (accounts[0].toLowerCase() !== state.account.toLowerCase()) {
      resetSession("Logged out: MetaMask account changed. Please log in again.");
    }
  } catch {
    // Ignore transient focus check errors
  }
});

updateMilestones();
updateRoleUI();
syncWriteActionButtons();
