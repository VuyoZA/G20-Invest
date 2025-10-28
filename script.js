// Demo Data (In real: Use backend DB)
let user = null;
let balance = 0;
let pendingDeposits = 0;
let pendingIncentives = 0;
let hasCycle = false; // Invested + Withdrew
let referralCode = '';
let investments = [];
let chart = null;

// Auth Modal
const modal = document.getElementById('authModal');
const loginBtn = document.getElementById('loginBtn');
const closeBtn = document.querySelector('.close');
const switchAuth = document.getElementById('switchAuth');
const authForm = document.getElementById('authForm');
const modalTitle = document.getElementById('modalTitle');
const toggleLink = document.getElementById('toggleLink');
const referralInput = document.getElementById('referralInput');

loginBtn.onclick = () => modal.style.display = 'block';
closeBtn.onclick = () => modal.style.display = 'none';
window.onclick = (e) => { if (e.target == modal) modal.style.display = 'none'; };

let isRegister = true;
switchAuth.onclick = (e) => {
  e.preventDefault();
  isRegister = !isRegister;
  modalTitle.textContent = isRegister ? 'Register' : 'Login';
  toggleLink.innerHTML = isRegister ? 'Already have an account? <a href="#" id="switchAuth">Login</a>' : 'New? <a href="#" id="switchAuth">Register</a>';
  referralInput.style.display = isRegister ? 'block' : 'none';
};

authForm.onsubmit = (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const refCode = document.getElementById('refCode').value;

  if (isRegister) {
    // Generate Referral Code
    referralCode = 'G20' + Math.random().toString(36).substr(2, 6).toUpperCase();
    user = { username, email, refCode: referralCode };
    if (refCode) { /* Track referral commission - demo alert */ alert('Referral applied!'); }
    localStorage.setItem('g20user', JSON.stringify(user));
  } else {
    // Login check (demo: always success)
    user = JSON.parse(localStorage.getItem('g20user')) || { username };
  }
  modal.style.display = 'none';
  if (user) showDashboard();
};

// Show Dashboard
function showDashboard() {
  document.getElementById('dashboard').style.display = 'block';
  document.getElementById('loginBtn').textContent = 'Dashboard';
  document.getElementById('refCodeDisplay').textContent = user.refCode;
  updateDisplay();
  initChart();
}

// Update Display
function updateDisplay() {
  document.getElementById('balance').textContent = `R${balance.toFixed(2)}`;
  document.getElementById('pendingDeposits').textContent = pendingDeposits;
  document.getElementById('pendingIncentives').textContent = `R${pendingIncentives.toFixed(2)}`;
}

// Invest
function invest(tier) {
  if (!user) return alert('Login first!');
  const amount = prompt(`Enter amount for ${tier} (Min R500):`);
  if (amount >= 500) {
    investments.push({ amount: parseFloat(amount), status: 'pending', startDate: null, tier });
    pendingDeposits++;
    updateDisplay();
    alert(`Deposit R${amount} submitted. Upload proof or wait for confirmation. Bank: FNB #123456789 Ref: ${user.username}`);
  }
}

// Manual Confirm (Demo: Click to simulate)
function confirmDeposit(index = investments.length - 1) {
  if (investments[index]) {
    investments[index].status = 'active';
    investments[index].startDate = new Date();
    pendingDeposits--;
    balance += investments[index].amount;
    setTimeout(() => {
      // Mature after 14 days
      const maturedAmount = investments[index].amount * 1.3;
      balance += (maturedAmount - investments[index].amount); // Add interest
      investments[index].status = 'matured';
      hasCycle = true; // Enable withdrawals
      updateDisplay();
      alert(`Investment matured! Withdrew R${maturedAmount}`);
    }, 1000); // Demo: Instant; real: 14*24*60*60*1000 ms
    updateDisplay();
  }
}

// Referral Incentive (Demo: Add on "referred deposit")
function addIncentive(amount) {
  const commission = amount * 0.1;
  pendingIncentives += commission;
  updateDisplay();
}

// Withdraw
function withdraw() {
  if (!user) return;
  const totalIncentives = pendingIncentives;
  if (totalIncentives < 1000) return alert('Need R1000+ in incentives.');
  if (!hasCycle) return alert('Complete one invest+withdraw cycle first.');
  balance += totalIncentives;
  pendingIncentives = 0;
  document.getElementById('withdrawStatus').textContent = 'Withdrawn! Check balance.';
  updateDisplay();
}

// Deposit Form
document.getElementById('depositForm').onsubmit = (e) => {
  e.preventDefault();
  const amount = parseFloat(document.getElementById('depositAmount').value);
  if (amount >= 500) {
    // Simulate investment
    invest('custom');
    // Demo confirm button (real: admin panel)
    setTimeout(() => confirmDeposit(), 2000);
  }
};

// Chart for Referrals (Demo Data)
function initChart() {
  const ctx = document.getElementById('referralChart').getContext('2d');
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Day 1', 'Day 7', 'Day 14'],
      datasets: [{ label: 'Referral Earnings', data: [0, 50, 200], borderColor: '#FCD34D', backgroundColor: '#10B981' }]
    },
    options: { scales: { y: { beginAtZero: true } } }
  });
}

// Load User on Refresh
if (localStorage.getItem('g20user')) {
  user = JSON.parse(localStorage.getItem('g20user'));
  showDashboard();
}