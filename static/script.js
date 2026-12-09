/* ======================================================
   VayuWatch – SHARED APPLICATION LOGIC
   ====================================================== */

/* -------- STATE -------- */
const state = {
  user: { name: 'Aanya Rao', email: 'aanya@email.com', city: 'Mumbai' },
  posts: [],
  challenges: [],
  awareness: [],
  charts: {},
};

const ECO_TIPS = [
  "Switching to a reusable water bottle saves ~156 plastic bottles per year.",
  "Cycling 10 km instead of driving saves ~2.3 kg of CO\u2082.",
  "Plant-based meals produce 50% less CO\u2082 than meat-based ones.",
  "Turning off lights when leaving a room reduces energy use by 10%.",
  "Taking cold showers saves up to 100 kg CO\u2082 per year.",
  "Composting food waste reduces methane emissions significantly.",
  "Using public transport cuts your carbon footprint by 70%.",
];

/* -------- THEME -------- */
function isLightTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light';
}
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('vayu-theme', t);
  updateChartsTheme();
  showNotif('🎨', `${t === 'dark' ? 'Dark' : 'Light'} mode activated!`);
  closeAllDropdowns();
}
function toggleTheme() {
  const next = isLightTheme() ? 'dark' : 'light';
  setTheme(next);
}
function loadTheme() {
  const t = localStorage.getItem('vayu-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', t);
}
loadTheme();

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  if (btn) btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
}

/* -------- DROPDOWNS -------- */
function toggleDropdown(id) {
  const dd = document.getElementById(id);
  if (!dd) return;
  const isOpen = dd.classList.contains('open');
  closeAllDropdowns();
  if (!isOpen) dd.classList.add('open');
}
function closeAllDropdowns() {
  document.querySelectorAll('.dropdown-menu').forEach(d => d.classList.remove('open'));
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.dropdown-wrapper')) closeAllDropdowns();
});

/* -------- SIDEBAR TOGGLE -------- */
function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sb) {
    const isOpen = sb.classList.toggle('open');
    if (overlay) overlay.classList.toggle('show', isOpen);
  }
}

/* -------- CLOCK & GREETING -------- */
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const el = document.getElementById('clock-display');
  if (el) el.textContent = `${h}:${m}:${s}`;
}

function updateGreeting() {
  const h = new Date().getHours();
  let g = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  
  // FIX: Pull the REAL name that Django rendered in the HTML dropdown
  const nameEl = document.getElementById('dd-name');
  const realName = nameEl ? nameEl.textContent.trim().split(' ')[0] : 'Eco User';
  
  const el = document.getElementById('greeting-text');
  if (el) el.textContent = `${g}, ${realName}! 🌿`;
}
setInterval(updateClock, 1000);

/* -------- NOTIFICATIONS -------- */
function showNotif(icon, msg) {
  const container = document.getElementById('notif-container');
  if (!container) return;
  const n = document.createElement('div');
  n.className = 'notif';
  n.innerHTML = `<span class="notif-icon">${icon}</span><span>${msg}</span><button class="notif-close" onclick="this.parentElement.remove()">✖</button>`;
  container.appendChild(n);
  setTimeout(() => { if (n.parentElement) n.remove(); }, 4000);
}

/* -------- PASSWORD STRENGTH -------- */
function checkPwStrength(val) {
  const bar = document.getElementById('pw-bar');
  const label = document.getElementById('pw-label');
  if (!bar || !label) return;
  let strength = 0;
  if (val.length >= 6) strength++;
  if (val.length >= 10) strength++;
  if (/[A-Z]/.test(val)) strength++;
  if (/[0-9]/.test(val)) strength++;
  if (/[^a-zA-Z0-9]/.test(val)) strength++;
  const colors = ['#ff4444','#ff8800','#ffcc00','#88dd00','#00cc44'];
  const labels = ['Very Weak','Weak','Fair','Strong','Very Strong'];
  const pct = (strength / 5) * 100;
  bar.style.width = pct + '%';
  bar.style.background = colors[strength - 1] || '#0a1f14';
  label.textContent = strength > 0 ? labels[strength - 1] : 'Enter password';
  label.style.color = colors[strength - 1] || 'var(--text-muted)';
}

// /* -------- AUTH HANDLERS -------- */
// function handleSignup() {
//   const name = document.getElementById('su-name').value.trim();
//   const email = document.getElementById('su-email').value.trim();
//   const pw = document.getElementById('su-pw').value;
//   const cpw = document.getElementById('su-cpw').value;
//   const city = document.getElementById('su-city').value.trim();
//   if (!name || !email || !pw) { showNotif('\u26A0\uFE0F','Please fill all required fields!'); return; }
//   if (pw !== cpw) { showNotif('\u274C','Passwords do not match!'); return; }
//   if (pw.length < 6) { showNotif('\u26A0\uFE0F','Password must be at least 6 characters!'); return; }
//   state.user = { name, email, city: city || 'Unknown' };
//   localStorage.setItem('vayu-user', JSON.stringify(state.user));
//   triggerConfetti();
//   showModal('\uD83C\uDF89', 'Account Created!', `Welcome to VayuWatch, ${name}! Let\'s start your eco journey.`, () => {
//     window.location.href = '../pages/dashboard.html';
//   });
// }
// function handleSignin() {
//   const email = document.getElementById('si-email').value.trim();
//   const pw = document.getElementById('si-pw').value;
//   if (!email || !pw) { showNotif('\u26A0\uFE0F','Please enter email and password!'); return; }
//   const stored = JSON.parse(localStorage.getItem('vayu-user') || '{}');
//   if (stored.email) state.user = stored;
//   window.location.href = '../pages/dashboard.html';
// }
// function handleForgot() {
//   const email = document.getElementById('fp-email').value.trim();
//   if (!email) { showNotif('\u26A0\uFE0F','Please enter your email!'); return; }
//   showModal('\uD83D\uDCE7','Reset Link Sent!',`A password reset link has been sent to ${email}. Please check your inbox.`, () => {
//     window.location.href = 'login.html';
//   });
// }

/* -------- AUTH HANDLERS (WITH OTP LOGIC) -------- */

// === SIGN UP OTP FLOW ===
// let signupOtpInterval;
// let isSignupEmailVerified = false;

// // 1. Show "Send OTP" button when valid email is typed
// function toggleSignupOtpBtn(val) {
//   const btn = document.getElementById('btn-send-otp');
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   if (isSignupEmailVerified) return; // Ignore if already verified
//   if (emailRegex.test(val)) {
//     btn.style.display = 'block';
//   } else {
//     btn.style.display = 'none';
//     document.getElementById('otp-group').style.display = 'none';
//   }
// }

// // 2. Click "Send OTP" -> Opens the input and starts the timer
// function handleSendSignupOTP() {
//   document.getElementById('btn-send-otp').style.display = 'none';
//   document.getElementById('otp-group').style.display = 'block';
//   document.getElementById('su-email').setAttribute('readonly', true); // Lock email
//   showNotif('OTP sent to your email!');
//   startSignupOtpTimer();
// }

// // 3. 30-Second Timer Logic
// function startSignupOtpTimer() {
//   const resendBtn = document.getElementById('btn-resend-otp');
//   resendBtn.disabled = true;
//   let timeLeft = 30;
//   resendBtn.textContent = `Resend in ${timeLeft}s`;
  
//   clearInterval(signupOtpInterval);
//   signupOtpInterval = setInterval(() => {
//     timeLeft--;
//     if (timeLeft <= 0) {
//       clearInterval(signupOtpInterval);
//       resendBtn.textContent = 'Resend OTP';
//       resendBtn.disabled = false;
//     } else {
//       resendBtn.textContent = `Resend in ${timeLeft}s`;
//     }
//   }, 1000);
// }

// // 4. Click "Resend OTP"
// function handleResendSignupOTP() {
//   showNotif('A new OTP has been sent!');
//   startSignupOtpTimer();
// }

// // 5. Verify the OTP
// function verifySignupOTP() {
//   const otp = document.getElementById('su-otp').value.trim();
//   if (!otp || otp.length < 4) { showNotif('Please enter a valid OTP!'); return; }
  
//   isSignupEmailVerified = true;
//   clearInterval(signupOtpInterval);
//   document.getElementById('otp-group').style.display = 'none'; // Hide OTP box
//   document.getElementById('email-verified-badge').style.display = 'block'; // Show tick
//   document.getElementById('su-email').style.borderColor = 'var(--emerald)';
//   showNotif('Email verified successfully!');
// }

// // Final Signup Submission
// function handleSignup() {
//   if (!isSignupEmailVerified) {
//     showNotif('⚠️', 'Please verify your email first!');
//     return;
//   }
//   const name = document.getElementById('su-name').value.trim();
//   const email = document.getElementById('su-email').value.trim();
//   const pw = document.getElementById('su-pw').value;
//   const cpw = document.getElementById('su-cpw').value;
//   const city = document.getElementById('su-city').value.trim();

//   if (!name || !pw) { showNotif('⚠️','Please fill all required fields!'); return; }
//   if (pw !== cpw) { showNotif('❌','Passwords do not match!'); return; }
//   if (pw.length < 6) { showNotif('⚠️','Password must be at least 6 characters!'); return; }

//   // Save state for frontend
//   state.user = { name, email, city: city || 'Unknown' };
//   localStorage.setItem('vayu-user', JSON.stringify(state.user));
  
//   triggerConfetti();
//   showModal('🎉', 'Account Created!', `Welcome to VayuWatch, ${name}! Let's start your eco journey.`, () => {
//     // When backend is ready, uncomment: document.getElementById('signup-form').submit();
//     window.location.href = '../pages/dashboard.html';
//   });
// }
// /* -------- AUTH HANDLERS -------- */
// let signupOtpInterval;

// function getCSRFToken() {
//   return document.querySelector('[name=csrfmiddlewaretoken]').value;
// }

// function toggleSignupOtpBtn(val) {
//   const btn = document.getElementById('btn-send-otp');
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   if (emailRegex.test(val)) {
//     btn.style.display = 'block';
//   } else {
//     btn.style.display = 'none';
//     document.getElementById('otp-group').style.display = 'none';
//     document.getElementById('btn-final-submit').style.display = 'none';
//   }
// }

// async function handleSendSignupOTP() {
//   const email = document.getElementById('su-email').value.trim();
  
//   try {
//     const response = await fetch('/api/send-otp/', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
//       body: JSON.stringify({ email: email })
//     });
    
//     const data = await response.json();
    
//     if (data.success) {
//       document.getElementById('btn-send-otp').style.display = 'none';
//       document.getElementById('otp-group').style.display = 'block';
//       document.getElementById('btn-final-submit').style.display = 'block';
//       document.getElementById('su-email').setAttribute('readonly', true);
//       showNotif('✉️', data.message);
//       startSignupOtpTimer();
//     } else {
//       showNotif('❌', data.message); // E.g., "Email already exists"
//     }
//   } catch (error) {
//     showNotif('⚠️', 'Server error. Please try again.');
//   }
// }

// function startSignupOtpTimer() {
//   const resendBtn = document.getElementById('btn-resend-otp');
//   resendBtn.disabled = true;
//   let timeLeft = 30;
//   resendBtn.textContent = `Resend in ${timeLeft}s`;
  
//   clearInterval(signupOtpInterval);
//   signupOtpInterval = setInterval(() => {
//     timeLeft--;
//     if (timeLeft <= 0) {
//       clearInterval(signupOtpInterval);
//       resendBtn.textContent = 'Resend OTP 🔄';
//       resendBtn.disabled = false;
//     } else {
//       resendBtn.textContent = `Resend in ${timeLeft}s`;
//     }
//   }, 1000);
// }

// async function verifyAndRegister() {
//   const payload = {
//     full_name: document.getElementById('su-name').value.trim(),
//     city: document.getElementById('su-city').value.trim(),
//     age: document.getElementById('su-age').value.trim(),
//     gender: document.getElementById('su-gender').value,
//     email: document.getElementById('su-email').value.trim(),
//     occupation: document.getElementById('su-occ').value,
//     password: document.getElementById('su-pw').value,
//     otp: document.getElementById('su-otp').value.trim()
//   };

//   const cpw = document.getElementById('su-cpw').value;

//   if (!payload.full_name || !payload.password || !payload.otp) { showNotif('⚠️','Please fill all required fields and OTP!'); return; }
//   if (payload.password !== cpw) { showNotif('❌','Passwords do not match!'); return; }
//   if (payload.password.length < 6) { showNotif('⚠️','Password must be at least 6 characters!'); return; }

//   try {
//     const response = await fetch('/api/register/', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
//       body: JSON.stringify(payload)
//     });
    
//     const data = await response.json();
    
//     if (data.success) {
//       clearInterval(signupOtpInterval);
      
//       // Save local state for frontend dashboard rendering
//       state.user = { name: payload.full_name, email: payload.email, city: payload.city };
//       localStorage.setItem('vayu-user', JSON.stringify(state.user));
      
//       triggerConfetti();
//       showModal('🎉', 'Account Created!', `Welcome to VayuWatch, ${payload.full_name}!`, () => {
//         window.location.href = '/dashboard/'; // Or wherever your dashboard lives
//       });
//     } else {
//       showNotif('❌', data.message); // E.g., "Invalid OTP"
//     }
//   } catch (error) {
//     showNotif('⚠️', 'Server error creating account.');
//   }
// }



// // === FORGOT PASSWORD OTP FLOW ===
// let forgotOtpInterval;
// let isForgotEmailVerified = false;

// function toggleForgotOtpBtn(val) {
//   const btn = document.getElementById('btn-fp-send-otp');
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   if (isForgotEmailVerified) return;
//   if (emailRegex.test(val)) {
//     btn.style.display = 'block';
//   } else {
//     btn.style.display = 'none';
//     document.getElementById('fp-otp-group').style.display = 'none';
//   }
// }

// function handleSendForgotOTP() {
//   document.getElementById('btn-fp-send-otp').style.display = 'none';
//   document.getElementById('fp-otp-group').style.display = 'block';
//   document.getElementById('fp-email').setAttribute('readonly', true);
//   showNotif('📤', 'OTP sent to your email!');
//   startForgotOtpTimer();
// }

// function startForgotOtpTimer() {
//   const resendBtn = document.getElementById('btn-fp-resend-otp');
//   resendBtn.disabled = true;
//   let timeLeft = 30;
//   resendBtn.textContent = `Resend in ${timeLeft}s`;
  
//   clearInterval(forgotOtpInterval);
//   forgotOtpInterval = setInterval(() => {
//     timeLeft--;
//     if (timeLeft <= 0) {
//       clearInterval(forgotOtpInterval);
//       resendBtn.textContent = 'Resend OTP 🔄';
//       resendBtn.disabled = false;
//     } else {
//       resendBtn.textContent = `Resend in ${timeLeft}s`;
//     }
//   }, 1000);
// }

// function handleResendForgotOTP() {
//   showNotif('📤', 'A new OTP has been sent!');
//   startForgotOtpTimer();
// }

// function verifyForgotOTP() {
//   const otp = document.getElementById('fp-otp').value.trim();
//   if (!otp || otp.length < 4) { showNotif('⚠️', 'Please enter a valid OTP!'); return; }
  
//   isForgotEmailVerified = true;
//   clearInterval(forgotOtpInterval);
//   document.getElementById('fp-otp-group').style.display = 'none';
//   document.getElementById('fp-email-verified-badge').style.display = 'block';
//   document.getElementById('fp-email').style.borderColor = 'var(--emerald)';
  
//   // Reveal the new password form
//   document.getElementById('fp-new-pw-group').style.display = 'block';
//   showNotif('✅', 'Email verified! Enter your new password.');
// }

// function handleFinalReset() {
//   const newPw = document.getElementById('fp-new-pw').value;
//   if (!newPw) { showNotif('⚠️','Please enter your new password!'); return; }

//   showModal('✅','Password Reset!',`Your password has been successfully updated.`, () => {
//     // When backend is ready, uncomment: document.getElementById('forgot-form').submit();
//     window.location.href = 'login.html';
//   });
// }

// // === LOGIN FLOW ===
// function handleSignin() {
//   const email = document.getElementById('si-email').value.trim();
//   const pw = document.getElementById('si-pw').value;
//   if (!email || !pw) { showNotif('⚠️','Please enter email and password!'); return; }
  
//   const stored = JSON.parse(localStorage.getItem('vayu-user') || '{}');
//   if (stored.email) state.user = stored;
//   window.location.href = '../pages/dashboard.html';
// }

/* -------- AUTH HANDLERS -------- */
let signupOtpInterval;
let isSignupEmailVerified = false;

function getCSRFToken() {
  return document.querySelector('[name=csrfmiddlewaretoken]').value;
}

// === SIGN UP FLOW ===
function toggleSignupOtpBtn(val) {
  const btn = document.getElementById('btn-send-otp');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (isSignupEmailVerified) return;
  if (emailRegex.test(val)) {
    btn.style.display = 'block';
  } else {
    btn.style.display = 'none';
    document.getElementById('otp-group').style.display = 'none';
    document.getElementById('btn-final-submit').style.display = 'none';
  }
}

async function handleSendSignupOTP() {
  const email = document.getElementById('su-email').value.trim();
  try {
    const response = await fetch('/api/send-otp/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ email: email })
    });
    const data = await response.json();
    if (data.success) {
      document.getElementById('btn-send-otp').style.display = 'none';
      document.getElementById('otp-group').style.display = 'block';
      document.getElementById('su-email').setAttribute('readonly', true);
      showNotif('✉️', data.message);
      startSignupOtpTimer();
    } else {
      showNotif('❌', data.message);
    }
  } catch (error) { showNotif('⚠️', 'Server error. Please try again.'); }
}

function startSignupOtpTimer() {
  const resendBtn = document.getElementById('btn-resend-otp');
  resendBtn.disabled = true;
  let timeLeft = 30;
  resendBtn.textContent = `Resend in ${timeLeft}s`;
  clearInterval(signupOtpInterval);
  signupOtpInterval = setInterval(() => {
    timeLeft--;
    if (timeLeft <= 0) {
      clearInterval(signupOtpInterval);
      resendBtn.textContent = 'Resend OTP';
      resendBtn.disabled = false;
    } else {
      resendBtn.textContent = `Resend in ${timeLeft}s`;
    }
  }, 1000);
}

// STEP 2: Verify the OTP against backend
async function verifySignupOTP() {
  const email = document.getElementById('su-email').value.trim();
  const otp = document.getElementById('su-otp').value.trim();
  if (!otp || otp.length < 4) { showNotif('⚠️', 'Please enter a valid OTP!'); return; }
  
  try {
    const response = await fetch('/api/verify-otp/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ email: email, otp: otp })
    });
    const data = await response.json();
    
    if (data.success) {
      isSignupEmailVerified = true;
      clearInterval(signupOtpInterval);
      document.getElementById('otp-group').style.display = 'none';
      document.getElementById('email-verified-badge').style.display = 'block';
      document.getElementById('su-email').style.borderColor = 'var(--emerald)';
      
      // Show Final Submit Button
      document.getElementById('btn-final-submit').style.display = 'block';
      showNotif('✅', data.message);
    } else { showNotif('❌', data.message); }
  } catch (error) { showNotif('⚠️', 'Server error verifying OTP.'); }
}

// STEP 3: Final Registration
async function handleSignup() {
  if (!isSignupEmailVerified) { showNotif('⚠️', 'Please verify your email first!'); return; }
  
  const payload = {
    full_name: document.getElementById('su-name').value.trim(),
    city: document.getElementById('su-city').value.trim(),
    age: document.getElementById('su-age').value.trim(),
    gender: document.getElementById('su-gender').value,
    email: document.getElementById('su-email').value.trim(),
    occupation: document.getElementById('su-occ').value,
    password: document.getElementById('su-pw').value,
  };
  const cpw = document.getElementById('su-cpw').value;

  if (!payload.full_name || !payload.password) { showNotif('⚠️','Please fill all fields!'); return; }
  if (payload.password !== cpw) { showNotif('❌','Passwords do not match!'); return; }

  try {
    const response = await fetch('/api/register/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data.success) {
      state.user = { name: payload.full_name, email: payload.email, city: payload.city };
      localStorage.setItem('vayu-user', JSON.stringify(state.user));
      triggerConfetti();
      showModal('🎉', 'Account Created!', `Welcome to VayuWatch, ${payload.full_name}!`, () => {
        window.location.href = '/dashboard/';
      });
    } else { showNotif('❌', data.message); }
  } catch (error) { showNotif('⚠️', 'Server error creating account.'); }
}

// // === FORGOT PASSWORD FLOW ===
// let forgotOtpInterval;
// let isForgotEmailVerified = false;

// function toggleForgotOtpBtn(val) {
//   const btn = document.getElementById('btn-fp-send-otp');
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   if (isForgotEmailVerified) return;
//   if (emailRegex.test(val)) {
//     btn.style.display = 'block';
//   } else {
//     btn.style.display = 'none';
//     document.getElementById('fp-otp-group').style.display = 'none';
//     document.getElementById('fp-new-pw-group').style.display = 'none';
//   }
// }

// async function handleSendForgotOTP() {
//   const email = document.getElementById('fp-email').value.trim();
//   // Assume backend has a /api/send-reset-otp/ logic similar to signup
//   document.getElementById('btn-fp-send-otp').style.display = 'none';
//   document.getElementById('fp-otp-group').style.display = 'block';
//   document.getElementById('fp-email').setAttribute('readonly', true);
//   showNotif('📤', 'OTP sent to your email!');
//   startForgotOtpTimer();
// }

// function startForgotOtpTimer() {
//   const resendBtn = document.getElementById('btn-fp-resend-otp');
//   resendBtn.disabled = true;
//   let timeLeft = 30;
//   resendBtn.textContent = `Resend in ${timeLeft}s`;
//   clearInterval(forgotOtpInterval);
//   forgotOtpInterval = setInterval(() => {
//     timeLeft--;
//     if (timeLeft <= 0) {
//       clearInterval(forgotOtpInterval);
//       resendBtn.textContent = 'Resend OTP 🔄';
//       resendBtn.disabled = false;
//     } else { resendBtn.textContent = `Resend in ${timeLeft}s`; }
//   }, 1000);
// }

// // STEP 2: Verify Forgot Password OTP
// async function verifyForgotOTP() {
//   const email = document.getElementById('fp-email').value.trim();
//   const otp = document.getElementById('fp-otp').value.trim();
//   if (!otp || otp.length < 4) { showNotif('⚠️', 'Please enter a valid OTP!'); return; }
  
//   // Here you would fetch /api/verify-otp/ to validate against session
//   isForgotEmailVerified = true;
//   clearInterval(forgotOtpInterval);
//   document.getElementById('fp-otp-group').style.display = 'none';
//   document.getElementById('fp-email-verified-badge').style.display = 'block';
//   document.getElementById('fp-email').style.borderColor = 'var(--emerald)';
  
//   // Show the new password fields
//   document.getElementById('fp-new-pw-group').style.display = 'block';
//   showNotif('✅', 'Email verified! Enter your new password.');
// }

// async function handleFinalReset() {
//   const newPw = document.getElementById('fp-new-pw').value;
//   if (!newPw) { showNotif('⚠️','Please enter your new password!'); return; }
//   // Send the new password to /api/reset-password/
//   showModal('✅','Password Reset!',`Your password has been successfully updated.`, () => {
//     window.location.href = '/login/';
//   });
// }

// === FORGOT PASSWORD FLOW ===
let forgotOtpInterval;
let isForgotEmailVerified = false;

function toggleForgotOtpBtn(val) {
  const btn = document.getElementById('btn-fp-send-otp');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (isForgotEmailVerified) return;
  if (emailRegex.test(val)) {
    btn.style.display = 'block';
  } else {
    btn.style.display = 'none';
    document.getElementById('fp-otp-group').style.display = 'none';
    document.getElementById('fp-new-pw-group').style.display = 'none';
  }
}

async function handleSendForgotOTP() {
  const email = document.getElementById('fp-email').value.trim();
  
  try {
    const response = await fetch('/api/send-reset-otp/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ email: email })
    });
    
    const data = await response.json();
    
    if (data.success) {
      document.getElementById('btn-fp-send-otp').style.display = 'none';
      document.getElementById('fp-otp-group').style.display = 'block';
      document.getElementById('fp-email').setAttribute('readonly', true);
      showNotif('📤', data.message);
      startForgotOtpTimer();
    } else {
      showNotif('❌', data.message); // e.g., "No account found"
    }
  } catch (error) {
    showNotif('⚠️', 'Server error sending OTP.');
  }
}

function startForgotOtpTimer() {
  const resendBtn = document.getElementById('btn-fp-resend-otp');
  resendBtn.disabled = true;
  let timeLeft = 30;
  resendBtn.textContent = `Resend in ${timeLeft}s`;
  clearInterval(forgotOtpInterval);
  forgotOtpInterval = setInterval(() => {
    timeLeft--;
    if (timeLeft <= 0) {
      clearInterval(forgotOtpInterval);
      resendBtn.textContent = 'Resend OTP';
      resendBtn.disabled = false;
    } else { resendBtn.textContent = `Resend in ${timeLeft}s`; }
  }, 1000);
}

async function verifyForgotOTP() {
  const email = document.getElementById('fp-email').value.trim();
  const otp = document.getElementById('fp-otp').value.trim();
  if (!otp || otp.length < 4) { showNotif('⚠️', 'Please enter a valid OTP!'); return; }
  
  try {
    const response = await fetch('/api/verify-reset-otp/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ email: email, otp: otp })
    });
    const data = await response.json();
    
    if (data.success) {
      isForgotEmailVerified = true;
      clearInterval(forgotOtpInterval);
      document.getElementById('fp-otp-group').style.display = 'none';
      document.getElementById('fp-email-verified-badge').style.display = 'block';
      document.getElementById('fp-email').style.borderColor = 'var(--emerald)';
      
      // Show the new password fields
      document.getElementById('fp-new-pw-group').style.display = 'block';
      showNotif('✅', data.message);
    } else {
      showNotif('❌', data.message);
    }
  } catch (error) {
    showNotif('⚠️', 'Server error verifying OTP.');
  }
}

async function handleFinalReset() {
  const email = document.getElementById('fp-email').value.trim();
  const newPw = document.getElementById('fp-new-pw').value;
  
  if (!newPw) { showNotif('⚠️','Please enter your new password!'); return; }
  
  try {
    const response = await fetch('/api/reset-password/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ email: email, new_password: newPw })
    });
    const data = await response.json();
    
    if (data.success) {
      showModal('✅', 'Password Reset!', data.message, () => {
        window.location.href = '/login/';
      });
    } else {
      showNotif('❌', data.message);
    }
  } catch (error) {
    showNotif('⚠️', 'Server error resetting password.');
  }
}

// // === LOGIN FLOW ===
// function handleSignin() {
//   const email = document.getElementById('si-email').value.trim();
//   const pw = document.getElementById('si-pw').value;
//   if (!email || !pw) { showNotif('⚠️','Please enter email and password!'); return; }
  
//   const stored = JSON.parse(localStorage.getItem('vayu-user') || '{}');
//   if (stored.email) state.user = stored;
//   window.location.href = '/dashboard/';
// }

// === LOGIN FLOW ===
async function handleSignin() {
  const email = document.getElementById('si-email').value.trim();
  const pw = document.getElementById('si-pw').value;
  
  if (!email || !pw) { showNotif('⚠️','Please enter email and password!'); return; }
  
  try {
    const response = await fetch('/api/login/', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        'X-CSRFToken': getCSRFToken() // Uses the same CSRF token helper we built for signup
      },
      body: JSON.stringify({ email: email, password: pw })
    });
    
    const data = await response.json();
    
    if (data.success) {
      showNotif('✅', data.message);
      
      // Save basic user info for the frontend dashboard to use
      state.user = { name: data.user_name, email: data.user_email, city: 'Local' };
      localStorage.setItem('vayu-user', JSON.stringify(state.user));
      
      // Give the success notification 1 second to show, then redirect
      setTimeout(() => {
         window.location.href = '/dashboard/'; // Or whatever URL your dashboard uses
      }, 1000);
      
    } else {
      // Show error (e.g., "Invalid email or password.")
      showNotif('❌', data.message);
    }
  } catch (error) {
    showNotif('⚠️', 'Server error. Please try again.');
  }
}



/* -------- MODAL HELPERS -------- */
function showModal(icon, title, text, cb) {
  const modal = document.getElementById('modal-success');
  if (!modal) return;
  document.getElementById('modal-icon').textContent = icon;
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-text').textContent = text;
  const btn = document.getElementById('modal-btn');
  btn.onclick = () => { closeModal('modal-success'); if (cb) cb(); };
  modal.classList.remove('hidden');
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}
function openPostModal() {
  const el = document.getElementById('modal-post');
  if (el) el.classList.remove('hidden');
}
function openChallengeModal() {
  const el = document.getElementById('modal-challenge');
  if (el) el.classList.remove('hidden');
}
function openAwarenessModal() {
  const el = document.getElementById('modal-awareness');
  if (el) el.classList.remove('hidden');
}

/* -------- CONFETTI -------- */
function triggerConfetti() {
  const colors = ['#00c896','#39ff14','#a8ffce','#ffd700','#ff6b6b'];
  for (let i = 0; i < 80; i++) {
    setTimeout(() => {
      const c = document.createElement('div');
      c.className = 'confetti-piece';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.top = '-10px';
      c.style.background = colors[Math.floor(Math.random() * colors.length)];
      c.style.width = (Math.random() * 8 + 4) + 'px';
      c.style.height = (Math.random() * 8 + 4) + 'px';
      c.style.animationDuration = (Math.random() * 1.5 + 1.5) + 's';
      c.style.animationDelay = (Math.random() * 0.5) + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3000);
    }, i * 30);
  }
}

// /* -------- INIT DASHBOARD USER -------- */
// function initUserUI() {
//   const saved = JSON.parse(localStorage.getItem('vayu-user') || '{}');
//   if (saved.name) state.user = { ...state.user, ...saved };
//   updateGreeting();
//   updateClock();
//   const { name, email } = state.user;
//   const initials = name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
//   ['sidebar-name','dd-name'].forEach(id => { const el = document.getElementById(id); if(el) el.textContent = name; });
//   ['sidebar-email','dd-email'].forEach(id => { const el = document.getElementById(id); if(el) el.textContent = email; });
//   const ava = document.getElementById('sidebar-ava');
//   if (ava) ava.textContent = initials;
// }

// /* -------- CHARTS (dashboard.html) -------- */
// const chartData = {
//   weekly: {
//     labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
//     data: [9.2, 7.8, 11.4, 8.6, 10.2, 6.5, 8.4],
//   },
//   monthly: {
//     labels: ['W1','W2','W3','W4'],
//     data: [58.4, 52.1, 61.3, 48.7],
//   },
//   yearly: {
//     labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
//     data: [210,185,220,195,215,180,230,200,190,175,205,188],
//   }
// };
// function initMainChart(period) {
//   const ctx = document.getElementById('main-chart');
//   if (!ctx || typeof Chart === 'undefined') return;
//   if (state.charts.main) state.charts.main.destroy();
//   const d = chartData[period];
//   const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 200);
//   gradient.addColorStop(0, 'rgba(0,200,150,0.4)');
//   gradient.addColorStop(1, 'rgba(0,200,150,0)');
//   state.charts.main = new Chart(ctx, {
//     type: 'line',
//     data: {
//       labels: d.labels,
//       datasets: [{
//         label: 'CO\u2082 (kg)', data: d.data,
//         borderColor: '#00c896', backgroundColor: gradient,
//         borderWidth: 2.5, pointBackgroundColor: '#00c896',
//         pointBorderColor: '#050d0a', pointBorderWidth: 2,
//         pointRadius: 5, tension: 0.4, fill: true,
//       }]
//     },
//     options: {
//       responsive: true,
//       plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0a1f14', borderColor: '#00c896', borderWidth: 1, titleColor: '#e8fff5', bodyColor: '#7ecba0' } },
//       scales: {
//         x: { grid: { color: 'rgba(0,200,150,0.07)' }, ticks: { color: '#7ecba0', font: { family: 'inherit', size: 11 } } },
//         y: { grid: { color: 'rgba(0,200,150,0.07)' }, ticks: { color: '#7ecba0', font: { family: 'inherit', size: 11 } } }
//       },
//       animation: { duration: 800, easing: 'easeInOutQuart' }
//     }
//   });
// }
// function initMonthlyChart() {
//   const ctx = document.getElementById('monthly-chart');
//   if (!ctx || typeof Chart === 'undefined') return;
//   if (state.charts.monthly) state.charts.monthly.destroy();
//   state.charts.monthly = new Chart(ctx, {
//     type: 'bar',
//     data: {
//       labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
//       datasets: [
//         { label: 'Transport', data: [85,70,95,80,90,65,100,78,72,60,82,74], backgroundColor: 'rgba(0,200,150,0.7)', borderRadius: 6 },
//         { label: 'Food', data: [55,48,62,52,58,45,65,50,48,40,55,48], backgroundColor: 'rgba(57,255,20,0.5)', borderRadius: 6 },
//         { label: 'Energy', data: [70,67,63,63,67,70,65,72,70,75,68,66], backgroundColor: 'rgba(0,100,60,0.7)', borderRadius: 6 },
//       ]
//     },
//     options: {
//       responsive: true,
//       plugins: { legend: { labels: { color: '#7ecba0', font: { family: 'inherit', size: 11 } } }, tooltip: { backgroundColor: '#0a1f14', borderColor: '#00c896', borderWidth: 1, titleColor: '#e8fff5', bodyColor: '#7ecba0' } },
//       scales: {
//         x: { stacked: false, grid: { color: 'rgba(0,200,150,0.07)' }, ticks: { color: '#7ecba0', font: { family: 'inherit', size: 10 } } },
//         y: { grid: { color: 'rgba(0,200,150,0.07)' }, ticks: { color: '#7ecba0', font: { family: 'inherit', size: 10 } } }
//       },
//       animation: { duration: 1000 }
//     }
//   });
// }
// function initEcoScoreChart() {
//   const ctx = document.getElementById('eco-score-chart');
//   if (!ctx || typeof Chart === 'undefined') return;
//   if (state.charts.eco) state.charts.eco.destroy();
//   const score = 74;
//   state.charts.eco = new Chart(ctx, {
//     type: 'doughnut',
//     data: {
//       datasets: [{
//         data: [score, 100 - score],
//         backgroundColor: ['#00c896', 'rgba(0,200,150,0.08)'],
//         borderWidth: 0,
//       }]
//     },
//     options: {
//       cutout: '75%',
//       plugins: { legend: { display: false }, tooltip: { enabled: false } },
//       animation: { animateRotate: true, duration: 1200 }
//     }
//   });
// }
// function switchGraph(period, btn) {
//   document.querySelectorAll('.graph-tab').forEach(t => t.classList.remove('active'));
//   btn.classList.add('active');
//   initMainChart(period);
// }
// function initDashboardCharts() {
//   initMainChart('weekly');
//   initMonthlyChart();
//   initEcoScoreChart();
// // }
// /* -------- FETCH AND RENDER DASHBOARD -------- */
// async function initDashboardCharts() {
//   if (typeof Chart === 'undefined') return;

//   try {
//     const response = await fetch('/api/dashboard-data/');
//     const data = await response.json();

//     if (data.success) {
//       // 1. Update Top Stat Cards
//       document.getElementById('dash-today-co2').textContent = data.today_co2 + ' kg';
//       document.getElementById('dash-weekly-co2').textContent = data.weekly_total + ' kg';
//       document.getElementById('dash-trees-needed').textContent = data.trees_needed;
//       document.getElementById('dash-streaks').innerHTML = `&#128293; ${data.streaks}`;
//       document.getElementById('eco-score-num').textContent = data.eco_score;

//       // Calculate Today vs Yesterday Badge
//       const todayDiff = data.today_co2 - data.yesterday_co2;
//       const todayMeta = document.getElementById('dash-today-meta');
//       if (todayDiff > 0) todayMeta.innerHTML = `<span class="badge-up">⬆️ +${todayDiff.toFixed(1)} kg</span> vs yesterday`;
//       else if (todayDiff < 0) todayMeta.innerHTML = `<span class="badge-down">⬇️ ${todayDiff.toFixed(1)} kg</span> vs yesterday`;
//       else todayMeta.innerHTML = `<span>No change vs yesterday</span>`;

//       // Calculate Weekly Badge
//       const weekDiff = data.weekly_total - data.prev_weekly_total;
//       const weekMeta = document.getElementById('dash-weekly-meta');
//       if (weekDiff > 0) weekMeta.innerHTML = `<span class="badge-up">⬆️ +${weekDiff.toFixed(1)} kg</span> vs last week`;
//       else if (weekDiff < 0) weekMeta.innerHTML = `<span class="badge-down">⬇️ ${weekDiff.toFixed(1)} kg</span> vs last week`;
//       else weekMeta.innerHTML = `<span>No change vs last week</span>`;


//       // 2. Initialize Line Chart (Trend Data)
//       const ctxMain = document.getElementById('main-chart')?.getContext('2d');
//       if (ctxMain) {
//         state.charts.main = new Chart(ctxMain, {
//           type: 'line',
//           data: {
//             labels: data.trend_labels,
//             datasets: [{
//               label: 'CO₂ Emitted (kg)',
//               data: data.trend_data,
//               borderColor: '#00c896',
//               backgroundColor: 'rgba(0, 200, 150, 0.1)',
//               borderWidth: 3,
//               tension: 0.4,
//               fill: true,
//               pointBackgroundColor: '#050d0a',
//               pointBorderColor: '#00c896',
//               pointRadius: 4,
//               pointHoverRadius: 6
//             }]
//           },
//           options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             plugins: { legend: { display: false } },
//             scales: {
//               y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#7ecba0' } },
//               x: { grid: { display: false }, ticks: { color: '#7ecba0' } }
//             }
//           }
//         });
//       }

//       // 3. Initialize Polar Area Chart (Category Breakdown)
//       const ctxMonthly = document.getElementById('monthly-chart')?.getContext('2d');
//       if (ctxMonthly) {
//         state.charts.monthly = new Chart(ctxMonthly, {
//           type: 'polarArea',
//           data: {
//             labels: ['Transport', 'Food', 'Energy', 'Water', 'Plastic'],
//             datasets: [{
//               data: data.categories,
//               backgroundColor: [
//                 'rgba(0, 200, 150, 0.7)',
//                 'rgba(255, 152, 0, 0.7)',
//                 'rgba(247, 183, 49, 0.7)',
//                 'rgba(0, 168, 255, 0.7)',
//                 'rgba(26, 127, 193, 0.7)'
//               ],
//               borderColor: 'transparent'
//             }]
//           },
//           options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             scales: {
//               r: {
//                 ticks: { display: false },
//                 grid: { color: 'rgba(255,255,255,0.05)' },
//                 angleLines: { color: 'rgba(255,255,255,0.05)' }
//               }
//             },
//             plugins: {
//               legend: { position: 'right', labels: { color: '#e8fff5', padding: 20, font: { family: "'Poppins', sans-serif" } } }
//             }
//           }
//         });
//       }

//       // 4. Initialize Eco Score Doughnut Chart
//       const ctxEco = document.getElementById('eco-score-chart')?.getContext('2d');
//       if (ctxEco) {
//         new Chart(ctxEco, {
//           type: 'doughnut',
//           data: {
//             datasets: [{
//               data: [data.eco_score, 100 - data.eco_score],
//               backgroundColor: ['#00c896', 'rgba(255,255,255,0.05)'],
//               borderWidth: 0,
//               cutout: '80%'
//             }]
//           },
//           options: {
//             responsive: false,
//             animation: { animateScale: true, duration: 1500 },
//             plugins: { tooltip: { enabled: false } }
//           }
//         });
//       }
//     }
//   } catch (error) {
//     console.error("Error fetching dashboard data:", error);
//   }
// }

/* -------- INIT DASHBOARD USER -------- */
function initUserUI() {
  updateGreeting();
  updateClock();
  
  // FIX: Set the Avatar initials based on the real Django name, not the hardcoded one
  const nameEl = document.getElementById('dd-name');
  if (nameEl) {
      const name = nameEl.textContent.trim();
      // Grabs the first letter of the first two words
      const initials = name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
      const ava = document.getElementById('sidebar-ava');
      if (ava) ava.textContent = initials;
  }
}

/* -------- INTERACTIVE TREES NEEDED LOGIC -------- */
let treeCycleState = 'daily'; // Default view

function toggleTreeCycle() {
  if (!dashboardAPI.success) return; // Wait until data loads

  const valEl = document.getElementById('dash-trees-needed');
  const labelEl = document.getElementById('tree-label');
  const metaEl = document.getElementById('tree-meta');

  // Quick fade-out animation for smooth UX
  valEl.style.opacity = 0;

  setTimeout(() => {
    if (treeCycleState === 'daily') {
        treeCycleState = 'weekly';
        valEl.textContent = dashboardAPI.trees_needed_weekly;
        labelEl.textContent = 'Trees Needed (Weekly)';
        metaEl.textContent = "to offset past 7 days' emissions";
    } else if (treeCycleState === 'weekly') {
        treeCycleState = 'monthly';
        valEl.textContent = dashboardAPI.trees_needed_monthly;
        labelEl.textContent = 'Trees Needed (Monthly)';
        metaEl.textContent = "to offset past 30 days' emissions";
    } else {
        treeCycleState = 'daily';
        valEl.textContent = dashboardAPI.trees_needed_daily;
        labelEl.textContent = 'Trees Needed (Daily)';
        metaEl.textContent = "to offset today's emissions";
    }
    
    valEl.style.opacity = 1; // Fade back in
  }, 150);
  
  showNotif('🌳', 'Switched to ' + treeCycleState + ' offset calculation');
}


/* -------- FETCH AND RENDER DASHBOARD -------- */
let dashboardAPI = {}; // Holds our data so tabs can swap instantly

function getChartPalette() {
  const light = isLightTheme();
  return {
    accent: light ? '#059669' : '#10d49b',
    accentFillTop: light ? 'rgba(5, 150, 105, 0.28)' : 'rgba(16, 212, 155, 0.35)',
    accentFillBottom: light ? 'rgba(5, 150, 105, 0.01)' : 'rgba(16, 212, 155, 0.01)',
    grid: light ? 'rgba(6, 95, 70, 0.09)' : 'rgba(255, 255, 255, 0.06)',
    tick: light ? '#376150' : '#98ccb4',
    pointBg: light ? '#ffffff' : '#040b08',
    track: light ? 'rgba(6, 95, 70, 0.1)' : 'rgba(255, 255, 255, 0.07)',
    tooltipBg: light ? '#ffffff' : '#0a1d15',
    tooltipText: light ? '#0b291d' : '#ecfbf4',
    tooltipBorder: light ? 'rgba(5, 150, 105, 0.25)' : 'rgba(16, 212, 155, 0.3)'
  };
}

function updateChartsTheme() {
  const p = getChartPalette();
  if (state.charts.main) {
    const c = state.charts.main;
    const ctx = c.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, 260);
    grad.addColorStop(0, p.accentFillTop);
    grad.addColorStop(1, p.accentFillBottom);
    c.data.datasets[0].borderColor = p.accent;
    c.data.datasets[0].backgroundColor = grad;
    c.data.datasets[0].pointBackgroundColor = p.pointBg;
    c.data.datasets[0].pointBorderColor = p.accent;
    c.options.scales.y.grid.color = p.grid;
    c.options.scales.y.ticks.color = p.tick;
    c.options.scales.x.ticks.color = p.tick;
    if (c.options.plugins?.tooltip) {
      c.options.plugins.tooltip.backgroundColor = p.tooltipBg;
      c.options.plugins.tooltip.titleColor = p.tooltipText;
      c.options.plugins.tooltip.bodyColor = p.tick;
      c.options.plugins.tooltip.borderColor = p.tooltipBorder;
    }
    c.update();
  }
  if (state.charts.monthly) {
    const c = state.charts.monthly;
    c.options.plugins.legend.labels.color = p.tick;
    c.options.scales.x.grid.color = p.grid;
    c.options.scales.x.ticks.color = p.tick;
    c.options.scales.y.grid.color = p.grid;
    c.options.scales.y.ticks.color = p.tick;
    if (c.options.plugins?.tooltip) {
      c.options.plugins.tooltip.backgroundColor = p.tooltipBg;
      c.options.plugins.tooltip.titleColor = p.tooltipText;
      c.options.plugins.tooltip.bodyColor = p.tick;
      c.options.plugins.tooltip.borderColor = p.tooltipBorder;
    }
    c.update();
  }
  if (state.charts.eco) {
    const c = state.charts.eco;
    c.data.datasets[0].backgroundColor = [p.accent, p.track];
    c.update();
  }
}

function switchGraph(period, btn) {
  document.querySelectorAll('.graph-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');

  if (!state.charts.main) return;

  // Swap the data based on the tab clicked
  if (period === 'days') {
    state.charts.main.data.labels = dashboardAPI.trend_days_labels;
    state.charts.main.data.datasets[0].data = dashboardAPI.trend_days_data;
  } else if (period === 'weeks') {
    state.charts.main.data.labels = dashboardAPI.trend_weeks_labels;
    state.charts.main.data.datasets[0].data = dashboardAPI.trend_weeks_data;
  } else if (period === 'months') {
    state.charts.main.data.labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    state.charts.main.data.datasets[0].data = dashboardAPI.trend_months_data;
  }
  
  state.charts.main.update(); // Redraw chart instantly!
}

async function initDashboardCharts() {
  if (typeof Chart === 'undefined') return;

  try {
    const url = '/api/dashboard-data/?t=' + new Date().getTime();
    const response = await fetch(url, { cache: "no-store" });
    const data = await response.json();

    if (data.success) {
      dashboardAPI = data; // Save to global variable for tabs
      const p = getChartPalette();

      // 1. Update Top Stat Cards
      document.getElementById('dash-today-co2').textContent = data.today_co2 + ' kg';
      document.getElementById('dash-weekly-co2').textContent = data.weekly_total + ' kg';

      document.getElementById('dash-streaks').innerHTML = `&#128293; ${data.streaks}`;
      document.getElementById('eco-score-num').textContent = data.eco_score;
      
      // Inject the dynamic title and streak into all the dashboard badges
      const rankEl = document.getElementById('eco-score-rank');
      if (rankEl) rankEl.innerHTML = data.user_title;

      const statTitle = document.getElementById('dash-title-badge');
      if (statTitle) statTitle.innerHTML = data.user_title;

      const ecoBadgeTitle = document.getElementById('eco-badge-title');
      if (ecoBadgeTitle) ecoBadgeTitle.innerHTML = data.user_title;

      const ecoBadgeStreak = document.getElementById('eco-badge-streak');
      if (ecoBadgeStreak) ecoBadgeStreak.innerHTML = `🔥 ${data.streaks}-Day Streak`;
      
      // Calculate Today vs Yesterday
      const todayDiff = (data.today_co2 - data.yesterday_co2).toFixed(1);
      const todayMeta = document.getElementById('dash-today-meta');
      
      if (todayDiff > 0) {
          todayMeta.innerHTML = `<span class="badge-up">▲ +${todayDiff} kg</span> vs yesterday`;
      } else if (todayDiff < 0) {
          todayMeta.innerHTML = `<span class="badge-down">▼ ${todayDiff} kg</span> vs yesterday`;
      } else {
          todayMeta.innerHTML = `<span>Same as yesterday</span>`;
      }

      // Calculate This Week vs Last Week
      const weekDiff = (data.weekly_total - data.prev_weekly_total).toFixed(1);
      const weekMeta = document.getElementById('dash-weekly-meta');
      
      if (weekDiff > 0) {
          weekMeta.innerHTML = `<span class="badge-up">▲ +${weekDiff} kg</span> vs last week`;
      } else if (weekDiff < 0) {
          weekMeta.innerHTML = `<span class="badge-down">▼ ${weekDiff} kg</span> vs last week`;
      } else {
          weekMeta.innerHTML = `<span>Same as last week</span>`;
      }
      
      document.getElementById('dash-trees-needed').textContent = data.trees_needed_daily;
      document.getElementById('dash-streaks').innerHTML = `&#128293; ${data.streaks}`;
      document.getElementById('eco-score-num').textContent = data.eco_score;

      // 2. Initialize Line Chart (Trend Data)
      const ctxMain = document.getElementById('main-chart')?.getContext('2d');
      if (ctxMain) {
        if (state.charts.main) state.charts.main.destroy();
        const grad = ctxMain.createLinearGradient(0, 0, 0, 260);
        grad.addColorStop(0, p.accentFillTop);
        grad.addColorStop(1, p.accentFillBottom);

        state.charts.main = new Chart(ctxMain, {
          type: 'line',
          data: {
            labels: data.trend_days_labels,
            datasets: [{
              label: 'CO₂ Emitted (kg)',
              data: data.trend_days_data,
              borderColor: p.accent,
              backgroundColor: grad,
              borderWidth: 2.8,
              tension: 0.4,
              fill: true,
              pointBackgroundColor: p.pointBg,
              pointBorderColor: p.accent,
              pointBorderWidth: 2.5,
              pointRadius: 4,
              pointHoverRadius: 6
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: p.tooltipBg,
                titleColor: p.tooltipText,
                bodyColor: p.tick,
                borderColor: p.tooltipBorder,
                borderWidth: 1,
                padding: 10,
                cornerRadius: 10
              }
            },
            scales: {
              y: { beginAtZero: true, grid: { color: p.grid }, ticks: { color: p.tick } },
              x: { grid: { display: false }, ticks: { color: p.tick } }
            }
          }
        });
      }

      // 3. Bar Chart (Monthly Category Breakdown)
      const ctxMonthly = document.getElementById('monthly-chart')?.getContext('2d');
      if (ctxMonthly) {
        if (state.charts.monthly) state.charts.monthly.destroy();
        state.charts.monthly = new Chart(ctxMonthly, {
          type: 'bar',
          data: {
            labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
            datasets: [
              { label: 'Transport', data: data.bar_transport, backgroundColor: 'rgba(16, 212, 155, 0.78)', borderRadius: 6 },
              { label: 'Food', data: data.bar_food, backgroundColor: 'rgba(245, 158, 11, 0.78)', borderRadius: 6 },
              { label: 'Energy', data: data.bar_energy, backgroundColor: 'rgba(14, 165, 233, 0.72)', borderRadius: 6 },
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { labels: { color: p.tick, usePointStyle: true, padding: 16 } },
              tooltip: {
                backgroundColor: p.tooltipBg,
                titleColor: p.tooltipText,
                bodyColor: p.tick,
                borderColor: p.tooltipBorder,
                borderWidth: 1,
                padding: 10,
                cornerRadius: 10
              }
            },
            scales: {
              x: { stacked: false, grid: { color: p.grid }, ticks: { color: p.tick } },
              y: { grid: { color: p.grid }, ticks: { color: p.tick } }
            }
          }
        });
      }

      // 4. Initialize Eco Score Doughnut Chart
      const ctxEco = document.getElementById('eco-score-chart')?.getContext('2d');
      if (ctxEco) {
        if (state.charts.eco) state.charts.eco.destroy();
        state.charts.eco = new Chart(ctxEco, {
          type: 'doughnut',
          data: {
            datasets: [{
              data: [data.eco_score, Math.max(0, 100 - data.eco_score)],
              backgroundColor: [p.accent, p.track],
              borderWidth: 0,
              borderRadius: 6,
              cutout: '80%'
            }]
          },
          options: {
            responsive: false,
            animation: { animateScale: true, duration: 1200 },
            plugins: { tooltip: { enabled: false } }
          }
        });
      }
    }
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
  }
}

// /* -------- SCOREBOARD (leaderboard.html) -------- */
// function initScoreboard() {
//   // Streak days
//   const daysEl = document.getElementById('streak-days');
//   if (daysEl) {
//     const days = ['M','T','W','T','F','S','S'];
//     days.forEach((d, i) => {
//       const el = document.createElement('div');
//       el.className = 'streak-day' + (i < 7 ? ' active' : '');
//       el.textContent = d;
//       daysEl.appendChild(el);
//     });
//   }
//   // Heatmap
//   const hm = document.getElementById('heatmap-grid');
//   if (hm) {
//     const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
//     for (let i = 0; i < 112; i++) {
//       const cell = document.createElement('div');
//       const r = Math.random();
//       cell.className = 'hm-cell' + (r > 0.85 ? ' hm-4' : r > 0.65 ? ' hm-3' : r > 0.45 ? ' hm-2' : r > 0.25 ? ' hm-1' : '');
//       const day = Math.floor(Math.random() * 28) + 1;
//       const month = months[Math.floor(i / 10)] || 'Dec';
//       cell.title = `${day} ${month} \u2022 Eco activity recorded`;
//       hm.appendChild(cell);
//     }
//   }
//   // Leaderboard
//   const leaders = [
//     { rank: 1, name: 'EcoHero_Raj', loc: 'Delhi', streak: '21 days', score: 97 },
//     { rank: 2, name: 'GreenGuru_Sia', loc: 'Mumbai', streak: '18 days', score: 93 },
//     { rank: 3, name: 'ClimateWarrior_V', loc: 'Pune', streak: '15 days', score: 89 },
//     { rank: 4, name: 'Aanya Rao', loc: 'Mumbai', streak: '7 days', score: 74, isUser: true },
//     { rank: 5, name: 'NatureNerd_Sam', loc: 'Chennai', streak: '12 days', score: 71 },
//     { rank: 6, name: 'EcoTech_Neel', loc: 'Hyderabad', streak: '9 days', score: 68 },
//     { rank: 7, name: 'GreenMind_Ria', loc: 'Kolkata', streak: '6 days', score: 62 },
//     { rank: 8, name: 'SustainKid_Dev', loc: 'Ahmedabad', streak: '4 days', score: 55 },
//   ];
//   const list = document.getElementById('leaderboard-list');
//   if (!list) return;
//   const rankClass = ['gold','silver','bronze'];
//   leaders.forEach(l => {
//     const row = document.createElement('div');
//     row.className = 'lb-row';
//     if (l.isUser) row.style.cssText = 'background:rgba(0,200,150,0.1);border-color:var(--emerald);';
//     const initials = l.name.split('_').pop()?.substring(0, 2).toUpperCase() || l.name.substring(0, 2).toUpperCase();
//     row.innerHTML = `
//       <div class="lb-rank ${rankClass[l.rank-1] || ''}">${l.rank <= 3 ? ['\uD83E\uDD47','\uD83E\uDD48','\uD83E\uDD49'][l.rank-1] : '#'+l.rank}</div>
//       <div class="lb-ava">${initials}</div>
//       <div class="lb-info"><div class="lb-name">${l.name}${l.isUser?' (You)':''}</div><div class="lb-streak">\uD83D\uDD25 ${l.streak} \u00B7 ${l.loc}</div></div>
//       <div class="lb-score">${l.score}</div>`;
//     list.appendChild(row);
//   });
// }

// /* -------- FETCH AND RENDER LEADERBOARD -------- */
// async function initScoreboard() {
//   const container = document.getElementById('leaderboard-list');
//   if (!container) return; // Only run on the Leaderboard page
  
//   container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-secondary);">Calculating global ranks...</div>';

//   try {
//     // Fetch real data from Django
//     const url = '/api/leaderboard-data/?t=' + new Date().getTime();
//     const response = await fetch(url, { cache: "no-store" });
//     const data = await response.json();
    
//     if (data.success) {
//       // 1. Update Profile Banner & Title
//       const nickNameEl = document.querySelector('.nick-name');
//       if (nickNameEl) nickNameEl.innerHTML = data.user_title;
      
//       // 2. Update Streak Counters
//       const streakNumEl = document.querySelector('.streak-num');
//       if (streakNumEl) streakNumEl.innerText = data.user_streak;
      
//       const streakDaysEl = document.getElementById('streak-days');
//       if (streakDaysEl) {
//          let dotsHTML = '';
//          // Show up to 7 visual dots representing the current week's streak progress
//          let activeDots = data.user_streak % 7;
//          if (data.user_streak > 0 && activeDots === 0) activeDots = 7;
         
//          for(let i=0; i<activeDots; i++) dotsHTML += `<div class="streak-circle active" style="width: 12px; height: 12px; border-radius: 50%; background: var(--emerald); box-shadow: 0 0 10px var(--emerald);"></div>`;
//          for(let i=0; i<(7 - activeDots); i++) dotsHTML += `<div class="streak-circle" style="width: 12px; height: 12px; border-radius: 50%; background: rgba(255,255,255,0.1);"></div>`;
//          streakDaysEl.innerHTML = `<div style="display:flex; gap: 8px; margin-top:0.5rem;">${dotsHTML}</div>`;
//       }

//       // 3. Update Global Ranks & Percentages
//       const miniRankEl = document.querySelector('.mini-rank-inner span');
//       if (miniRankEl) miniRankEl.innerText = '#' + data.user_rank;
      
//       const miniRankSubEl = document.querySelector('.mini-rank-sub');
//       if (miniRankSubEl) miniRankSubEl.innerText = 'Top ' + data.top_percent + '%';
      
//       const bigPctEl = document.querySelector('.rank-ring-inner div[style]');
//       if (bigPctEl) bigPctEl.innerText = data.top_percent + '%';
      
//       const rankTextParas = document.querySelectorAll('.rank-circle-card p');
//       if (rankTextParas.length >= 2) {
//          rankTextParas[0].innerHTML = `You are in the <strong style="color:var(--emerald);">top ${data.top_percent}%</strong> globally!`;
//          rankTextParas[1].innerText = `Rank #${data.user_rank} of ${data.total_users} users`;
//       }

//       // 4. Update 30-Day Heatmap Activity Grid
//       const heatmapGrid = document.getElementById('heatmap-grid');
//       if (heatmapGrid) {
//         heatmapGrid.innerHTML = '';
//         data.heatmap.forEach(day => {
//           const cell = document.createElement('div');
//           // Add 'hm-active' class if the user logged data on that date
//           cell.className = 'hm-cell ' + (day.logged ? 'hm-active' : 'hm-dim');
//           cell.title = day.date + (day.logged ? ' (Logged)' : ' (Missed)');
//           heatmapGrid.appendChild(cell);
//         });
//       }

//       // 5. Update Leaderboard List
//       container.innerHTML = '';
//       data.top_15.forEach((u, index) => {
//         let medal = `#${index + 1}`;
//         if (index === 0) medal = '🥇';
//         if (index === 1) medal = '🥈';
//         if (index === 2) medal = '🥉';
        
//         // Highlight the row if it belongs to the logged-in user!
//         // ... (inside data.top_15.forEach in script.js) ...
//         const isMe = u.id === data.my_id;
//         const bgHighlight = isMe ? 'background: rgba(0, 200, 150, 0.1); border: 1px solid var(--emerald);' : 'border: 1px solid transparent;';

//         container.innerHTML += `
//           <div class="lb-row" style="display: flex; align-items: center; gap: 1.2rem; padding: 1rem 1.2rem; border-radius: 10px; margin-bottom: 0.5rem; ${bgHighlight}">
//             <div class="lb-rank" style="width: 30px; font-weight: bold; color: var(--emerald); font-size: 1.2rem;">${medal}</div>
//             <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, var(--emerald), var(--neon)); display: flex; align-items: center; justify-content: center; font-weight: bold; color: #000; font-size: 1rem;">
//               ${u.initials}
//             </div>
//             <div style="flex: 1;">
//               <div style="font-weight: bold; color: var(--text-primary);">${u.name} ${isMe ? '(You)' : ''}</div>
//               <div style="font-size: 0.8rem; color: var(--text-secondary);">📍 ${u.city} • 🔥 ${u.streak} Days • ${u.co2} kg CO₂</div>
//             </div>
            
//             <div style="font-weight: bold; color: var(--neon); text-align: right; font-size: 1.3rem;">
//               ${u.eco_score} <span style="font-size: 0.7rem; color: var(--text-secondary); display:block;">Score</span>
//             </div>
//           </div>
//         `;
//       });
//     }
//   } catch (error) {
//     console.error("Error fetching leaderboard data:", error);
//     container.innerHTML = '<div style="color:var(--text-secondary);">Failed to load rankings.</div>';
//   }
// }

// /* ======================================================
//    LEADERBOARD & HEATMAP LOGIC
//    ====================================================== */
// async function initScoreboard() {
//   const container = document.getElementById('leaderboard-list');
//   if (!container) return; // Only run on the Leaderboard page
  
//   container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-secondary);">Calculating global ranks...</div>';

//   try {
//     // Fetch real data from Django API
//     const url = '/api/leaderboard-data/?t=' + new Date().getTime();
//     const response = await fetch(url, { cache: "no-store" });
//     const data = await response.json();
    
//     if (data.success) {
//       // 1. Update Profile Banner & Title
//       const nickNameEl = document.querySelector('.nick-name');
//       if (nickNameEl) nickNameEl.innerHTML = data.user_title;
      
//       // 2. Update Streak Counters
//       const streakNumEl = document.querySelector('.streak-num');
//       if (streakNumEl) streakNumEl.innerText = data.user_streak;
      
//       const streakDaysEl = document.getElementById('streak-days');
//       if (streakDaysEl) {
//          let dotsHTML = '';
//          let activeDots = data.user_streak % 7;
//          if (data.user_streak > 0 && activeDots === 0) activeDots = 7;
         
//          for(let i=0; i<activeDots; i++) dotsHTML += `<div class="streak-circle active" style="width: 12px; height: 12px; border-radius: 50%; background: var(--emerald); box-shadow: 0 0 10px var(--emerald);"></div>`;
//          for(let i=0; i<(7 - activeDots); i++) dotsHTML += `<div class="streak-circle" style="width: 12px; height: 12px; border-radius: 50%; background: rgba(255,255,255,0.1);"></div>`;
//          streakDaysEl.innerHTML = `<div style="display:flex; gap: 8px; margin-top:0.5rem;">${dotsHTML}</div>`;
//       }

//       // 3. Update Global Ranks & Percentages
//       const miniRankEl = document.getElementById('mini-rank-val');
//       if (miniRankEl) miniRankEl.innerText = '#' + data.user_rank;
      
//       const miniRankSubEl = document.getElementById('mini-rank-sub');
//       if (miniRankSubEl) miniRankSubEl.innerText = 'Top ' + data.top_percent + '%';
      
//       const bigPctEl = document.getElementById('big-rank-pct');
//       if (bigPctEl) bigPctEl.innerText = data.top_percent + '%';
      
//       // Update the sentences below the circle
//       const rankText1 = document.getElementById('rank-text-1');
//       if (rankText1) rankText1.innerHTML = `You are in the <strong style="color:var(--emerald);">top ${data.top_percent}%</strong> globally!`;
      
//       const rankText2 = document.getElementById('rank-text-2');
//       if (rankText2) rankText2.innerText = `Rank #${data.user_rank} of ${data.total_users} users`;

//       // // 4. Update 30-Day Heatmap Activity Grid
//       // const heatmapGrid = document.getElementById('heatmap-grid');
//       // if (heatmapGrid) {
//       //   heatmapGrid.innerHTML = '';
//       //   data.heatmap.forEach(day => {
//       //     const cell = document.createElement('div');
//       //     // Add 'hm-active' class if the user logged data on that date
//       //     cell.className = 'hm-cell ' + (day.logged ? 'hm-active' : 'hm-dim');
//       //     cell.title = day.date + (day.logged ? ' (Logged)' : ' (Missed)');
//       //     heatmapGrid.appendChild(cell);
//       //   });
//       // }
//       // 4. Update 30-Day Heatmap Activity Grid (BULLETPROOF VERSION)
//       // 4. Update TRUE Monthly Heatmap Activity Grid
//       // 4. Render 3-Month Heatmap using your custom CSS grids!
//       const heatmapGrid = document.getElementById('heatmap-grid');
//       if (heatmapGrid) {
//         heatmapGrid.innerHTML = '';
//         heatmapGrid.style.cssText = 'display: flex; flex-direction: column; gap: 1rem; width: 100%;';
        
//         data.heatmap.forEach(monthData => {
//           // Create the wrapper for the month
//           const wrapper = document.createElement('div');
//           wrapper.className = 'hm-month-wrapper';
          
//           // Create the Month Label (e.g. "Mar", "Apr")
//           const label = document.createElement('div');
//           label.className = 'hm-month-label';
//           label.innerText = monthData.month;
//           wrapper.appendChild(label);
          
//           // Create the 15x2 Grid container
//           const grid = document.createElement('div');
//           grid.className = 'hm-grid-2row';
          
//           // Fix: If a month has 31 days, make it 16 columns so the last box fits perfectly
//           if (monthData.total_days > 30) {
//              grid.style.gridTemplateColumns = 'repeat(16, 18px)';
//           }
          
//           // Populate the boxes
//           monthData.days.forEach(day => {
//             const cell = document.createElement('div');
//             cell.className = 'hm-cell'; // Your base CSS class
            
//             if (day.is_future) {
//                // Empty dotted box for future days
//                cell.style.backgroundColor = 'transparent';
//                cell.style.border = '1px dashed rgba(255, 255, 255, 0.15)';
//                cell.title = day.date + ' (Upcoming)';
//             } else {
//                if (day.logged) {
//                    cell.classList.add('hm-active'); // Your Green Glow class
//                    cell.title = day.date + ' (Logged Data)';
//                } else {
//                    cell.classList.add('hm-dim'); // Your Dark Green class
//                    cell.title = day.date + ' (Missed)';
//                }
//             }
//             grid.appendChild(cell);
//           });
          
//           wrapper.appendChild(grid);
//           heatmapGrid.appendChild(wrapper);
//         });
//       }

//       // 5. Build Top 15 Leaderboard List
//       container.innerHTML = '';
//       data.top_15.forEach((u, index) => {
//         let medal = `#${index + 1}`;
//         if (index === 0) medal = '🥇';
//         if (index === 1) medal = '🥈';
//         if (index === 2) medal = '🥉';
        
//         // Highlight the row if it belongs to the logged-in user!
//         const isMe = u.id === data.my_id;
//         const bgHighlight = isMe ? 'background: rgba(0, 200, 150, 0.1); border: 1px solid var(--emerald);' : 'border: 1px solid transparent;';

//         container.innerHTML += `
//           <div class="lb-row" style="display: flex; align-items: center; gap: 1.2rem; padding: 1rem 1.2rem; border-radius: 10px; margin-bottom: 0.5rem; ${bgHighlight}">
//             <div class="lb-rank" style="width: 30px; font-weight: bold; color: var(--emerald); font-size: 1.2rem;">${medal}</div>
//             <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, var(--emerald), var(--neon)); display: flex; align-items: center; justify-content: center; font-weight: bold; color: #000; font-size: 1rem;">
//               ${u.initials}
//             </div>
//             <div style="flex: 1;">
//               <div style="font-weight: bold; color: var(--text-primary);">${u.name} ${isMe ? '(You)' : ''}</div>
//               <div style="font-size: 0.8rem; color: var(--text-secondary);">📍 ${u.city} • 🔥 ${u.streak} Days • ${u.co2} kg CO₂</div>
//             </div>
//             <div style="font-weight: bold; color: var(--neon); text-align: right; font-size: 1.3rem;">
//               ${u.eco_score} <span style="font-size: 0.7rem; color: var(--text-secondary); display:block;">Score</span>
//             </div>
//           </div>
//         `;
//       });
//     } else {
//       container.innerHTML = '<div style="color:#ff6b6b; text-align:center;">Failed to load data.</div>';
//     }
//   } catch (error) {
//     console.error("Error fetching leaderboard data:", error);
//     container.innerHTML = '<div style="color:#ff6b6b; padding: 1rem;">Failed to load rankings. Please check Django console.</div>';
//   }
// }
/* ======================================================
   LEADERBOARD & HEATMAP LOGIC
   ====================================================== */
let currentLbScope = 'global';
let currentHeatmapOffset = 0; // 0 = current 3 months, 1 = past 3 months

// Function triggered by clicking the Leaderboard Title
function toggleLeaderboardScope() {
  currentLbScope = currentLbScope === 'global' ? 'local' : 'global';
  initScoreboard();
}

// Function triggered by clicking the < or > buttons
function shiftHeatmap(direction) {
  currentHeatmapOffset += direction;
  if (currentHeatmapOffset < 0) currentHeatmapOffset = 0; // Prevent going into the future
  initScoreboard();
}

async function initScoreboard() {
  const container = document.getElementById('leaderboard-list');
  if (!container) return; 
  
  container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-secondary);">Calculating ranks...</div>';

  try {
    // NEW: Fetching data using our dynamic variables!
    const url = `/api/leaderboard-data/?scope=${currentLbScope}&heatmap_offset=${currentHeatmapOffset}&t=${new Date().getTime()}`;
    const response = await fetch(url, { cache: "no-store" });
    const data = await response.json();
    
    if (data.success) {
      // 1. Update Scope Titles (Global vs City)
      const lbTitleText = document.getElementById('lb-title-text');
      const miniRankTitle = document.getElementById('mini-rank-heading');
      
      if (currentLbScope === 'local' && data.user_city && data.user_city !== 'Global') {
        if (lbTitleText) lbTitleText.innerText = `${data.user_city} Leaderboard`;
        if (miniRankTitle) miniRankTitle.innerText = 'City Rank';
      } else {
        if (lbTitleText) lbTitleText.innerText = 'Global Leaderboard';
        if (miniRankTitle) miniRankTitle.innerText = 'Global Rank';
        currentLbScope = 'global'; // Reset safely if no city
      }

      // 2. Profile Details
      const nickNameEl = document.querySelector('.nick-name');
      if (nickNameEl) nickNameEl.innerHTML = data.user_title;
      
      const streakNumEl = document.querySelector('.streak-num');
      if (streakNumEl) streakNumEl.innerText = data.user_streak;
      
      const streakDaysEl = document.getElementById('streak-days');
      if (streakDaysEl) {
         let dotsHTML = '';
         let activeDots = data.user_streak % 7;
         if (data.user_streak > 0 && activeDots === 0) activeDots = 7;
         const dayLabels = ['M','T','W','T','F','S','S'];
         for(let i=0; i<7; i++) {
           dotsHTML += `<div class="streak-day${i < activeDots ? ' active' : ''}">${dayLabels[i]}</div>`;
         }
         streakDaysEl.innerHTML = dotsHTML;
      }

      // 3. Update Ranks
      const miniRankEl = document.getElementById('mini-rank-val');
      if (miniRankEl) miniRankEl.innerText = '#' + data.user_rank;

      const miniRankSubEl = document.getElementById('mini-rank-sub');
      if (miniRankSubEl) miniRankSubEl.innerText = 'Top ' + data.top_percent + '%';
      
      const bigPctEl = document.getElementById('big-rank-pct');
      if (bigPctEl) bigPctEl.innerText = data.top_percent + '%';
      
      // Dynamic sentences that change based on scope!
      const scopeWord = currentLbScope === 'local' ? `in ${data.user_city}` : 'globally';
      const rankText1 = document.getElementById('rank-text-1');
      if (rankText1) rankText1.innerHTML = `You are in the <strong style="color:var(--emerald);">top ${data.top_percent}%</strong> ${scopeWord}!`;
      
      const rankText2 = document.getElementById('rank-text-2');
      if (rankText2) rankText2.innerText = `Rank #${data.user_rank} of ${data.total_users} users`;

      // 4. Update Dynamic Heatmap
      const heatmapGrid = document.getElementById('heatmap-grid');
      if (heatmapGrid) {
        heatmapGrid.innerHTML = '';
        heatmapGrid.style.cssText = 'display: flex; flex-direction: column; gap: 1rem; width: 100%;';
        
        data.heatmap.forEach(monthData => {
          const wrapper = document.createElement('div');
          wrapper.className = 'hm-month-wrapper';
          
          const label = document.createElement('div');
          label.className = 'hm-month-label';
          label.innerText = monthData.month;
          wrapper.appendChild(label);
          
          const grid = document.createElement('div');
          grid.className = 'hm-grid-2row';
          if (monthData.total_days > 30) grid.style.gridTemplateColumns = 'repeat(16, 16px)';
          
          monthData.days.forEach(day => {
            const cell = document.createElement('div');
            cell.className = 'hm-cell'; 
            if (day.is_future) {
               cell.classList.add('hm-future');
               cell.title = day.date + ' (Upcoming)';
            } else {
               if (day.logged) {
                   cell.classList.add('hm-active');
                   cell.title = day.date + ' (Logged Data)';
               } else {
                   cell.classList.add('hm-dim');
                   cell.title = day.date + ' (Missed)';
               }
            }
            grid.appendChild(cell);
          });
          wrapper.appendChild(grid);
          heatmapGrid.appendChild(wrapper);
        });
      }

      // 5. Build Top 15 Leaderboard List
      container.innerHTML = '';
      data.top_15.forEach((u, index) => {
        let medal = `#${index + 1}`;
        if (index === 0) medal = '🥇';
        if (index === 1) medal = '🥈';
        if (index === 2) medal = '🥉';
        
        const isMe = u.id === data.my_id;

        container.innerHTML += `
          <div class="lb-row ${isMe ? 'active-user' : ''}">
            <div class="lb-rank">${medal}</div>
            <div class="lb-ava">${u.initials}</div>
            <div class="lb-info">
              <div class="lb-name">${u.name} ${isMe ? '<span style="color:var(--emerald);font-weight:700;">(You)</span>' : ''}</div>
              <div class="lb-streak">📍 ${u.city} • 🔥 ${u.streak} Days • ${u.co2} kg CO₂</div>
            </div>
            <div class="lb-score tabular-nums">
              ${u.eco_score} <span>Eco Score</span>
            </div>
          </div>
        `;
      });
    }
  } catch (error) {
    console.error("Error fetching leaderboard data:", error);
    container.innerHTML = '<div style="color:#ff6b6b; padding: 1rem;">Failed to load rankings.</div>';
  }
}



// /* -------- CO2 CALCULATION (input.html) -------- */
// function calculateCO2() {
//   const car = parseFloat(document.getElementById('in-car').value) || 0;
//   const bike = parseFloat(document.getElementById('in-bike').value) || 0;
//   const bus = parseFloat(document.getElementById('in-bus').value) || 0;
//   const veg = parseFloat(document.getElementById('in-veg').value) || 0;
//   const nonveg = parseFloat(document.getElementById('in-nonveg').value) || 0;
//   const vegan = parseFloat(document.getElementById('in-vegan').value) || 0;
//   const plastic = parseFloat(document.getElementById('in-plastic').value) || 0;
//   const elec = parseFloat(document.getElementById('in-elec').value) || 0;
//   const fuelType = document.getElementById('fuel-type').value;
//   if (!car && !bike && !bus && !veg && !nonveg && !vegan && !plastic && !elec) {
//     const warn = document.getElementById('modal-warn');
//     if (warn) warn.classList.remove('hidden');
//     return;
//   }
//   let carFactor = 0.21;
//   switch(fuelType) {
//     case 'diesel': carFactor = 0.25; break;
//     case 'ev': carFactor = 0.05; break;
//     case 'cng': carFactor = 0.16; break;
//     default: carFactor = 0.21;
//   }
//   const transport = (car * carFactor) + (bike * 0.08) + (bus * 0.04);
//   const food = (veg * 1.7) + (nonveg * 5.5) + (vegan * 0.9);
//   const plasticCO2 = plastic * 0.1;
//   const energy = elec * 0.82;
//   const total = transport + food + plasticCO2 + energy;
//   const categories = [
//     { label:'Transport', value:transport, color:'#00c896' },
//     { label:'Food', value:food, color:'#ff9800' },
//     { label:'Plastic', value:plasticCO2, color:'#1a7fc1' },
//     { label:'Energy', value:energy, color:'#f7b731' }
//   ];
//   let html = `
//   <div style="text-align:center;margin-bottom:1.8rem;animation:fadeUp .5s ease;">
//     <div style="font-size:3.5rem;font-weight:900;background:linear-gradient(135deg,#00c896,#7fffd4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
//       ${total.toFixed(2)}
//     </div>
//     <div style="color:var(--text-muted);font-size:.9rem;letter-spacing:.5px;">kg CO\u2082 Emitted Today</div>
//   </div>`;
//   categories.forEach(c => {
//     const pct = total > 0 ? (c.value / total * 100).toFixed(1) : 0;
//     html += `
//     <div class="result-bar-label">
//       <span>${c.label}</span>
//       <span style="color:${c.color}">${c.value.toFixed(2)} kg (${pct}%)</span>
//     </div>
//     <div class="result-bar-track">
//       <div class="result-bar-fill" style="width:0%;background:${c.color}" data-width="${pct}%"></div>
//     </div>`;
//   });
//   const tips = [];
//   if (car > 20 && fuelType !== 'ev') tips.push('Consider switching to an EV or using carpooling to reduce transport emissions.');
//   if (nonveg > 1) tips.push('Reducing meat consumption even once a week can significantly lower your footprint.');
//   if (plastic > 5) tips.push('Use reusable bags and bottles to minimize plastic waste.');
//   if (elec > 10) tips.push('Switch to LED lighting and energy-efficient appliances.');
//   if (tips.length > 0) {
//     html += `<h4 style="margin-top:1.5rem;margin-bottom:.8rem;color:var(--emerald);">\uD83D\uDCA1 Eco Suggestions</h4>`;
//     tips.forEach(t => {
//       html += `<div class="eco-tip"><span style="color:var(--emerald);margin-right:.5rem;">🌿</span>${t}</div>`;
//     });
//   }
//   document.getElementById('result-content').innerHTML = html;
//   document.getElementById('modal-result').classList.remove('hidden');
//   setTimeout(() => {
//     document.querySelectorAll('.result-bar-fill').forEach(bar => { bar.style.width = bar.dataset.width; });
//   }, 120);
//   const todayEl = document.getElementById('today-co2');
//   if (todayEl) todayEl.textContent = total.toFixed(1) + ' kg';
// }

// /* -------- CO2 CALCULATION & DATABASE SAVE -------- */
// async function calculateCO2() {
//   // Extract base values (defaulting to 0)
//   const distance_km = parseFloat(document.getElementById('in-bus')?.value) || 0;
//   const veg = parseFloat(document.getElementById('in-veg')?.value) || 0;
//   const nonveg = parseFloat(document.getElementById('in-nonveg')?.value) || 0;
//   const vegan = parseFloat(document.getElementById('in-vegan')?.value) || 0;
  
//   const plasticSmall = parseFloat(document.getElementById('in-plastic-small')?.value) || 0;
//   const plasticLarge = parseFloat(document.getElementById('in-plastic-large')?.value) || 0;
  
//   const fuelType = document.getElementById('fuel-type')?.value || 'petrol';
//   const vehicleType = document.getElementById('vehicle-type')?.value || 'car';

//   const getAppTime = (id) => {
//     const hr = parseFloat(document.getElementById(`app-${id}-hr`)?.value) || 0;
//     const min = parseFloat(document.getElementById(`app-${id}-min`)?.value) || 0;
//     return hr + (min / 60);
//   };

//   const appEnergy = 
//     (getAppTime('ac') * 1.5) + (getAppTime('cooler') * 0.2) + (getAppTime('fan') * 0.075) +
//     (getAppTime('light') * 0.04) + (getAppTime('micro') * 1.2) + (getAppTime('tv') * 0.1) +
//     (getAppTime('fridge') * 0.15) + (getAppTime('wash') * 0.5) + (getAppTime('pc') * 0.1);

//   const elec = (parseFloat(document.getElementById('in-elec')?.value) || 0) + appEnergy;

//   const waterShower = parseFloat(document.getElementById('in-water-shower')?.value) || 0;
//   const waterFlush = parseFloat(document.getElementById('in-water-flush')?.value) || 0;
//   const waterOther = parseFloat(document.getElementById('in-water-other')?.value) || 0;
//   const totalWaterLiters = (waterShower * 10) + (waterFlush * 6) + waterOther;

//   if (!distance_km && !veg && !nonveg && !vegan && !plasticSmall && !plasticLarge && !elec && !totalWaterLiters) {
//     const warn = document.getElementById('modal-warn');
//     if (warn) warn.classList.remove('hidden');
//     return;
//   }

//   // Calculate Transport
//   let transport = 0;
//   let factor = 0.21;
//   if (vehicleType === 'car') {
//      if (fuelType === 'diesel') factor = 0.25;
//      else if (fuelType === 'ev') factor = 0.05;
//      else if (fuelType === 'cng') factor = 0.16;
//      transport = distance_km * factor;
//   } else if (vehicleType === 'bike') {
//      transport = distance_km * 0.08;
//   } else if (vehicleType === 'bus' || vehicleType === 'Metro' || vehicleType === 'train') {
//      transport = distance_km * 0.04;
//   } else if (vehicleType === 'cycle') {
//      transport = 0;
//   }

//   // Calculate Subtotals
//   const food = (veg * 1.7) + (nonveg * 5.5) + (vegan * 0.9);
//   const plasticCO2 = (plasticSmall * 0.05) + (plasticLarge * 0.2);
//   const energy = elec * 0.82; 
//   const waterCO2 = totalWaterLiters * 0.0003; 

//   const total = transport + food + plasticCO2 + energy + waterCO2;

// Developer: ROHIT
async function calculateCO2() {
  // Extract base values (defaulting to 0)
  const distance_km = parseFloat(document.getElementById('in-bus')?.value) || 0;
  const veg = parseFloat(document.getElementById('in-veg')?.value) || 0;
  const nonveg = parseFloat(document.getElementById('in-nonveg')?.value) || 0;
  const vegan = parseFloat(document.getElementById('in-vegan')?.value) || 0;
  
  const plasticSmall = parseFloat(document.getElementById('in-plastic-small')?.value) || 0;
  const plasticLarge = parseFloat(document.getElementById('in-plastic-large')?.value) || 0;
  
  const fuelType = document.getElementById('fuel-type')?.value || 'petrol';
  const vehicleType = document.getElementById('vehicle-type')?.value || 'car';

  const getAppTime = (id) => {
    const hr = parseFloat(document.getElementById(`app-${id}-hr`)?.value) || 0;
    const min = parseFloat(document.getElementById(`app-${id}-min`)?.value) || 0;
    return hr + (min / 60);
  };

  const appEnergy = 
    (getAppTime('ac') * 1.5) + (getAppTime('cooler') * 0.2) + (getAppTime('fan') * 0.075) +
    (getAppTime('light') * 0.04) + (getAppTime('micro') * 1.2) + (getAppTime('tv') * 0.1) +
    (getAppTime('fridge') * 0.15) + (getAppTime('wash') * 0.5) + (getAppTime('pc') * 0.1);

  const elec = (parseFloat(document.getElementById('in-elec')?.value) || 0) + appEnergy;

  const waterShower = parseFloat(document.getElementById('in-water-shower')?.value) || 0;
  const waterFlush = parseFloat(document.getElementById('in-water-flush')?.value) || 0;
  const waterOther = parseFloat(document.getElementById('in-water-other')?.value) || 0;
  const totalWaterLiters = (waterShower * 10) + (waterFlush * 6) + waterOther;

  // Improved Validation: Check if the sum of all inputs is exactly 0
  const totalInputs = distance_km + veg + nonveg + vegan + plasticSmall + plasticLarge + elec + totalWaterLiters;
  
  if (totalInputs === 0) {
    const warn = document.getElementById('modal-warn');
    if (warn) warn.classList.remove('hidden');
    return;
  }

  // Calculate Transport
  let transport = 0;
  let factor = 0.21;
  if (vehicleType === 'car') {
     if (fuelType === 'diesel') factor = 0.25;
     else if (fuelType === 'ev') factor = 0.10; // Updated for well-to-wheel grid emissions
     else if (fuelType === 'cng') factor = 0.16;
     transport = distance_km * factor;
  } else if (vehicleType === 'bike') {
     transport = distance_km * 0.08;
  } else if (vehicleType === 'bus' || vehicleType === 'Metro' || vehicleType === 'train') {
     transport = distance_km * 0.04;
  } else if (vehicleType === 'cycle') {
     transport = 0;
  }

  // Calculate Subtotals
  const food = (veg * 1.7) + (nonveg * 5.5) + (vegan * 0.9);
  const plasticCO2 = (plasticSmall * 0.05) + (plasticLarge * 0.2);
  const energy = elec * 0.82; 
  const waterCO2 = totalWaterLiters * 0.0008; // Updated to account for wastewater treatment

  // Final Total
  const total = transport + food + plasticCO2 + energy + waterCO2; 
  
  
  // Create UI Output
  const categories = [
    { label:'Transport', value:transport, color:'#00c896' },
    { label:'Food', value:food, color:'#ff9800' },
    { label:'Energy & Apps', value:energy, color:'#f7b731' },
    { label:'Water', value:waterCO2, color:'#00a8ff' },
    { label:'Plastic', value:plasticCO2, color:'#1a7fc1' }
  ];

  let html = `
  <div style="text-align:center;margin-bottom:1.8rem;animation:fadeUp .5s ease;">
    <div style="font-size:3.5rem;font-weight:900;background:linear-gradient(135deg,#00c896,#7fffd4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
      ${total.toFixed(2)}
    </div>
    <div style="color:var(--text-muted);font-size:.9rem;letter-spacing:.5px;">kg CO\u2082 Emitted Today</div>
  </div>`;
  
  categories.forEach(c => {
    const pct = total > 0 ? (c.value / total * 100).toFixed(1) : 0;
    html += `
    <div class="result-bar-label">
      <span>${c.label}</span>
      <span style="color:${c.color}">${c.value.toFixed(2)} kg (${pct}%)</span>
    </div>
    <div class="result-bar-track">
      <div class="result-bar-fill" style="width:0%;background:${c.color}" data-width="${pct}%"></div>
    </div>`;
  });

  document.getElementById('result-content').innerHTML = html;
  document.getElementById('modal-result').classList.remove('hidden');
  setTimeout(() => { document.querySelectorAll('.result-bar-fill').forEach(bar => { bar.style.width = bar.dataset.width; }); }, 120);
  
  const todayEl = document.getElementById('today-co2');
  if (todayEl) todayEl.textContent = total.toFixed(1) + ' kg';

  // --- SAVE TO DATABASE ---
  const payload = {
    fuel_type: fuelType, vehicle_type: vehicleType, distance_km: distance_km,
    veg_meals: veg, nonveg_meals: nonveg, vegan_meals: vegan,
    plastic_small: plasticSmall, plastic_large: plasticLarge,
    water_shower_min: waterShower, water_flush_count: waterFlush, water_other_liters: waterOther,
    elec_meter_kwh: document.getElementById('in-elec')?.value || 0,
    ac_hr: document.getElementById('app-ac-hr')?.value || 0, ac_min: document.getElementById('app-ac-min')?.value || 0,
    cooler_hr: document.getElementById('app-cooler-hr')?.value || 0, cooler_min: document.getElementById('app-cooler-min')?.value || 0,
    fan_hr: document.getElementById('app-fan-hr')?.value || 0, fan_min: document.getElementById('app-fan-min')?.value || 0,
    light_hr: document.getElementById('app-light-hr')?.value || 0, light_min: document.getElementById('app-light-min')?.value || 0,
    micro_hr: document.getElementById('app-micro-hr')?.value || 0, micro_min: document.getElementById('app-micro-min')?.value || 0,
    tv_hr: document.getElementById('app-tv-hr')?.value || 0, tv_min: document.getElementById('app-tv-min')?.value || 0,
    fridge_hr: document.getElementById('app-fridge-hr')?.value || 0, fridge_min: document.getElementById('app-fridge-min')?.value || 0,
    wash_hr: document.getElementById('app-wash-hr')?.value || 0, wash_min: document.getElementById('app-wash-min')?.value || 0,
    pc_hr: document.getElementById('app-pc-hr')?.value || 0, pc_min: document.getElementById('app-pc-min')?.value || 0,
    total_co2: total.toFixed(2)
  };

  try {
    const response = await fetch('/api/save-input/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    console.log("Database Save Status:", data.message);
  } catch (error) {
    console.error("Failed to sync with database.");
  }
}

// /* -------- COMMUNITY (community.html) -------- */
// function initCommunity() {
//   const defaultPosts = [
//     { user: 'Arjun Sharma', loc: 'Delhi', initials: 'AS', content: '\uD83C\uDF3F Just completed Day 7 of the Zero Plastic Challenge! Switched entirely to cloth bags and metal straws. Feeling amazing! Who\'s with me?', time: '2 hours ago', likes: 24 },
//     { user: 'Kavya Nair', loc: 'Bangalore', initials: 'KN', content: '\uD83D\uDEB2 Cycled to work for the entire week instead of taking my car. Saved roughly 3.5 kg of CO\u2082! Small steps, big impact. #GreenCommute', time: '5 hours ago', likes: 41 },
//     { user: 'Rahul Gupta', loc: 'Pune', initials: 'RG', content: '\uD83C\uDF31 Planted 5 trees in my neighbourhood today as part of the VayuWatch Tree Planting Drive. Join us this weekend!', time: '1 day ago', likes: 67 },
//   ];
//   defaultPosts.forEach(p => state.posts.push(p));
//   renderPosts();
// }
// function renderPosts() {
//   const list = document.getElementById('posts-list');
//   if (!list) return;
//   list.innerHTML = '';
//   [...state.posts].reverse().forEach((p, i) => {
//     const idx = state.posts.length - 1 - i;
//     const div = document.createElement('div');
//     div.className = 'post-card';
//     div.innerHTML = `
//       <div class="post-header">
//         <div class="post-ava">${p.initials}</div>
//         <div><div class="post-user-name">${p.user}</div><div class="post-meta"><span>📍</span> ${p.loc} \u00B7 ${p.time}</div></div>
//       </div>
//       <div class="post-content">${p.content}</div>
//       <div class="post-actions">
//         <button class="action-btn" id="like-btn-${idx}" onclick="toggleLike(${idx})"><span>❤️</span> <span id="like-count-${idx}">${p.likes || 0}</span></button>
//         <button class="action-btn" onclick="toggleComment(${idx})"><span>💬</span> Comment</button>
//         <button class="action-btn" onclick="sharePost()"><span>🔗</span> Share</button>
//       </div>
//       <div class="comments-section" id="comments-${idx}">
//         <div id="comments-list-${idx}"></div>
//         <div class="comment-input-row">
//           <input class="comment-input" id="comment-input-${idx}" placeholder="Write a comment..." />
//           <button class="comment-submit" onclick="addComment(${idx})">Post</button>
//         </div>
//       </div>`;
//     list.appendChild(div);
//   });
// }
// function toggleLike(idx) {
//   const btn = document.getElementById('like-btn-' + idx);
//   const countEl = document.getElementById('like-count-' + idx);
//   const p = state.posts[idx];
//   p.liked = !p.liked;
//   p.likes = (p.likes || 0) + (p.liked ? 1 : -1);
//   btn.classList.toggle('liked', p.liked);
//   countEl.textContent = p.likes;
//   if (p.liked) showNotif('\u2764\uFE0F', 'Post liked!');
// }
// function toggleComment(idx) {
//   const el = document.getElementById('comments-' + idx);
//   if (el) el.classList.toggle('open');
// }
// function addComment(idx) {
//   const input = document.getElementById('comment-input-' + idx);
//   const text = input.value.trim();
//   if (!text) return;
//   const listEl = document.getElementById('comments-list-' + idx);
//   const c = document.createElement('div');
//   c.style.cssText = 'padding:.4rem 0;font-size:.85rem;color:var(--text-secondary);border-bottom:1px solid var(--glass-border);margin-bottom:.4rem;';
//   c.innerHTML = `<strong style="color:var(--emerald);">${state.user.name}</strong>: ${text}`;
//   listEl.appendChild(c);
//   input.value = '';
//   showNotif('\uD83D\uDCAC', 'Comment added!');
// }
// function sharePost() { showNotif('\uD83D\uDD17', 'Post link copied to clipboard!'); }
// function submitPost() {
//   const content = document.getElementById('post-content').value.trim();
//   if (!content) { showNotif('\u26A0\uFE0F', 'Please write something first!'); return; }
//   const { name, city } = state.user;
//   const initials = name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
//   state.posts.push({ user: name, loc: city, initials, content, time: 'Just now', likes: 0 });
//   renderPosts();
//   document.getElementById('post-content').value = '';
//   closeModal('modal-post');
//   showNotif('\u2705', 'Post published!');
// }

// /* -------- CHALLENGES (challenge.html) -------- */
// function initChallenges() {
//   state.challenges = [
//     { emoji: '\uD83D\uDEB4', title: 'No Car Week', desc: 'Avoid using cars for an entire week. Use cycling, walking, or public transport.', difficulty: 'Medium', participants: 1243, progress: 65, days: 5 },
//     { emoji: '\uD83E\uDD57', title: 'Plant-Based 7 Days', desc: 'Go fully plant-based for 7 days and see how much CO\u2082 you can save.', difficulty: 'Easy', participants: 3421, progress: 45, days: 3 },
//     { emoji: '\u267B\uFE0F', title: 'Zero Plastic Week', desc: 'Eliminate all single-use plastics for 7 days. Carry your own bags and bottles.', difficulty: 'Hard', participants: 876, progress: 30, days: 2 },
//     { emoji: '\uD83D\uDCA1', title: 'Energy Saver Month', desc: 'Reduce your electricity consumption by 30% this month with smart habits.', difficulty: 'Medium', participants: 2156, progress: 80, days: 12 },
//     { emoji: '\uD83C\uDF33', title: 'Plant & Grow', desc: 'Plant at least 3 trees this month. Document your progress with photos.', difficulty: 'Easy', participants: 4532, progress: 55, days: 18 },
//   ];
//   renderChallenges();
// }
// function renderChallenges() {
//   const list = document.getElementById('challenges-list');
//   if (!list) return;
//   list.innerHTML = '';
//   state.challenges.forEach((c, i) => {
//     const badgeClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' }[c.difficulty] || 'badge-easy';
//     const div = document.createElement('div');
//     div.className = 'challenge-card';
//     div.innerHTML = `
//       <div class="challenge-img"><span style="font-size:3.5rem;position:relative;z-index:1;">${c.emoji}</span></div>
//       <div class="challenge-body">
//         <div class="challenge-title">${c.title}</div>
//         <div class="challenge-desc">${c.desc}</div>
//         <div class="challenge-meta">
//           <span class="challenge-badge ${badgeClass}">${c.difficulty}</span>
//           <span style="font-size:.75rem;color:var(--text-muted);">\uD83D\uDD25 ${c.participants.toLocaleString()} joined</span>
//         </div>
//         <div class="challenge-progress-label"><span>Progress</span><span style="color:var(--emerald);">${c.progress}%</span></div>
//         <div class="progress-track"><div class="progress-fill" style="width:0%" data-w="${c.progress}%"></div></div>
//         <div class="countdown">\u23F1 ${c.days} days remaining</div>
//         <button class="join-btn ${c.joined ? 'joined' : ''}" onclick="joinChallenge(${i},this)">${c.joined ? '\u2705 Joined' : 'Join Challenge'}</button>
//       </div>`;
//     list.appendChild(div);
//   });
//   setTimeout(() => {
//     document.querySelectorAll('.progress-fill').forEach(b => { b.style.width = b.dataset.w; });
//   }, 100);
// }
// function joinChallenge(idx, btn) {
//   state.challenges[idx].joined = !state.challenges[idx].joined;
//   btn.textContent = state.challenges[idx].joined ? '\u2705 Joined' : 'Join Challenge';
//   btn.classList.toggle('joined', state.challenges[idx].joined);
//   if (state.challenges[idx].joined) {
//     showNotif('\uD83C\uDFC6', `Joined "${state.challenges[idx].title}"!`);
//     triggerConfetti();
//   }
// }
// function submitChallenge() {
//   const title = document.getElementById('ch-title').value.trim();
//   const desc = document.getElementById('ch-desc').value.trim();
//   if (!title || !desc) { showNotif('\u26A0\uFE0F', 'Please fill in title and description!'); return; }
//   state.challenges.unshift({ emoji: '\uD83C\uDF1F', title, desc, difficulty: document.getElementById('ch-diff').value, participants: 1, progress: 0, days: parseInt(document.getElementById('ch-dur').value) });
//   renderChallenges();
//   closeModal('modal-challenge');
//   showNotif('\uD83C\uDFC6', 'Challenge created!');
// }
/* ======================================================
   COMMUNITY FEED LOGIC
   ====================================================== */

function openPostModal() {
  document.getElementById('post-content').value = '';
  document.getElementById('modal-post').classList.remove('hidden');
}

async function initCommunity() {
  loadPosts();
}

// 1. Fetch & Render All Posts
async function loadPosts() {
  const container = document.getElementById('posts-list');
  if (!container) return;
  
  container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-secondary);">Loading community feed...</div>';

  try {
    const response = await fetch('/api/community/posts/?t=' + new Date().getTime(), { cache: "no-store" });
    const data = await response.json();
    
    if (data.success) {
      container.innerHTML = '';
      if (data.posts.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-secondary);">No posts yet. Be the first to share!</div>';
        return;
      }

      data.posts.forEach(post => {
        const likedClass = post.is_liked ? 'liked' : '';
        
        // Render Comments
        let commentsHTML = '';
        post.comments.forEach(c => {
          commentsHTML += `
            <div class="comment-item">
              <div class="comment-author">${c.author_name}:</div>
              <div class="comment-text">${c.content}</div>
            </div>`;
        });

        const postHTML = `
          <div class="post-card">
            <div class="post-header">
              <div class="post-ava">${post.initials}</div>
              <div>
                <div class="post-user-name">${post.author_name}</div>
                <div class="post-meta">📍 ${post.location} • ${post.timestamp}</div>
              </div>
            </div>
            
            <p class="post-content">${post.content}</p>
            
            <div class="post-actions">
              <button class="action-btn ${likedClass}" id="like-btn-${post.id}" onclick="likePost(${post.id})">
                ❤️ <span id="like-count-${post.id}">${post.likes_count}</span>
              </button>
              <button class="action-btn" onclick="toggleComments(${post.id})">
                💬 ${post.comments.length}
              </button>
              <button class="action-btn" onclick="sharePost(${post.id})">
                🔗 <span id="share-count-${post.id}">${post.shares_count}</span>
              </button>
            </div>

            <div id="comment-box-${post.id}" class="comments-section" style="display: none;">
              ${commentsHTML}
              <div class="comment-input-row">
                <input type="text" id="comment-input-${post.id}" class="comment-input" placeholder="Write a comment...">
                <button class="comment-submit" onclick="submitComment(${post.id})">Post</button>
              </div>
            </div>
          </div>
        `;
        container.innerHTML += postHTML;
      });
    }
  } catch (error) {
    console.error("Error loading posts:", error);
  }
}

// 2. Submit New Post
async function submitPost() {
  const content = document.getElementById('post-content').value;
  if (!content.trim()) {
    showNotif('⚠️', 'Post cannot be empty!');
    return;
  }
  
  const csrfToken = getCSRFToken();
  if(!csrfToken) return alert("Missing CSRF Token!");

  try {
    const res = await fetch('/api/community/create/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken },
      body: JSON.stringify({ content: content })
    });
    const data = await res.json();
    if (data.success) {
      closeModal('modal-post');
      showNotif('🌍', 'Post shared with the community!');
      loadPosts(); // Reload feed instantly
    }
  } catch (e) {
    showNotif('❌', 'Error sharing post.');
  }
}

// 3. Toggle Like
async function likePost(postId) {
  try {
    const res = await fetch('/api/community/like/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ post_id: postId })
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById(`like-count-${postId}`).innerText = data.likes;
      const btn = document.getElementById(`like-btn-${postId}`);
      if (btn) btn.classList.toggle('liked', !!data.liked);
    }
  } catch(e) { console.error("Like failed", e); }
}

// 4. Submit Comment
async function submitComment(postId) {
  const input = document.getElementById(`comment-input-${postId}`);
  const text = input.value.trim();
  if(!text) return;

  try {
    const res = await fetch('/api/community/comment/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ post_id: postId, content: text })
    });
    const data = await res.json();
    if (data.success) {
      input.value = '';
      loadPosts(); // Refresh to show new comment
    }
  } catch(e) { console.error("Comment failed", e); }
}

// 5. Share Post (Increment counter & copy link)
async function sharePost(postId) {
  try {
    const res = await fetch('/api/community/share/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ post_id: postId })
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById(`share-count-${postId}`).innerText = data.shares;
      navigator.clipboard.writeText("Check out this VayuWatch post: " + window.location.origin + "/community/");
      showNotif('🔗', 'Link copied to clipboard!');
    }
  } catch(e) { console.error("Share failed", e); }
}



/* ======================================================
   DATABASE-DRIVEN ECO CHALLENGES LOGIC
   ====================================================== */

// async function initChallenges() {
//   const container = document.getElementById('challenges-list');
//   if (!container) return; 
  
//   container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-secondary);">Syncing active environment targets...</div>';

//   try {
//     const response = await fetch('/api/challenges/?t=' + new Date().getTime(), { cache: "no-store" });
//     const data = await response.json();
    
//     if (data.success) {
//       container.innerHTML = ''; 
      
//       if (data.challenges.length === 0) {
//         container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-muted);">No active targets published yet.</div>';
//         return;
//       }
      
//       data.challenges.forEach(c => {
//         const badgeClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' }[c.difficulty] || 'badge-easy';
        
//         // Scope definitions
//         const scopeLabel = c.is_global ? '🌍 Global Target' : '🔒 Personal Goal';
        
//         // ONLY show "🔥 X joined" if it is a Global Challenge!
//         const participantHTML = c.is_global 
//             ? `<span style="font-size:.75rem;color:var(--text-secondary);">🔥 ${c.participants.toLocaleString()} joined</span>` 
//             : ``; 
            
//         // ONLY show Delete button if it is a Personal Challenge they created
//         const deleteBtnHTML = (c.is_creator && !c.is_global)
//             ? `<button onclick="deleteChallenge(${c.id})" style="background:transparent; border:none; color:#ff6b6b; cursor:pointer; font-size:1.1rem; padding-left: 10px;" title="Delete Challenge">🗑️</button>` 
//             : '';

//         container.innerHTML += `
//           <div class="challenge-card" style="position:relative;">
//             <div style="position:absolute; top: 12px; right: 15px; display:flex; align-items:center;">
//                 <div style="font-size: 0.7rem; padding: 3px 8px; background: rgba(255,255,255,0.05); border-radius: 20px; color: var(--text-secondary); border: 1px solid var(--glass-border);">${scopeLabel}</div>
//                 ${deleteBtnHTML}
//             </div>

//             <div class="challenge-img"><span style="font-size:3.5rem;position:relative;z-index:1;">${c.emoji}</span></div>
//             <div class="challenge-body">
//               <div class="challenge-title" style="margin-top:0.5rem;">${c.title}</div>
//               <div class="challenge-desc">${c.desc}</div>
              
//               <div class="challenge-meta" style="margin-top:0.8rem; margin-bottom:0.8rem; display: flex; align-items: center; justify-content: space-between;">
//                 <span class="challenge-badge ${badgeClass}">${c.difficulty}</span>
//                 ${participantHTML}
//               </div>
              
//               ${c.joined ? `
//                 <div class="challenge-progress-label"><span>Current Progress</span><span style="color:var(--emerald); font-weight:600;">${c.progress}%</span></div>
//                 <div class="progress-track" style="margin-bottom:0.8rem;"><div class="progress-fill" style="width:0%" data-w="${c.progress}%"></div></div>
//               ` : ''}
              
//               <div class="countdown" style="font-size:0.8rem; color:var(--text-muted); margin-bottom:1rem;">⏱ ${c.days_remaining} days remaining</div>
              
//               <button class="join-btn ${c.joined ? 'joined' : ''}" style="width:100%; font-weight:500;" onclick="toggleJoinChallenge(${c.id})">
//                 ${c.joined ? 'Quit Challenge' : 'Join Challenge'}
//               </button>
//             </div>
//           </div>`;
//       });
      
//       // Animate progress bars
//       setTimeout(() => {
//         document.querySelectorAll('.progress-fill').forEach(b => { b.style.width = b.dataset.w; });
//       }, 120);
//     }
//   } catch (error) {
//     console.error("Error loading targets:", error);
//     container.innerHTML = '<div style="text-align:center; padding: 2rem; color:#ff6b6b;">Failed to load challenges.</div>';
//   }
// }

// async function toggleJoinChallenge(challengeId) {
//   try {
//     const response = await fetch('/api/challenges/toggle/', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
//       body: JSON.stringify({ challenge_id: challengeId })
//     });
//     const data = await response.json();
//     if (data.success) {
//       if (data.joined) { showNotif('🏆', 'Challenge Joined!'); triggerConfetti(); } 
//       else { showNotif('ℹ️', 'Challenge Quit.'); }
//       initChallenges();
//     }
//   } catch (e) { showNotif('❌', 'Error updating status.'); }
// }

// async function submitChallenge() {
//   const title = document.getElementById('ch-title').value.trim();
//   const desc = document.getElementById('ch-desc').value.trim();
//   const duration = document.getElementById('ch-dur').value;
//   const difficulty = document.getElementById('ch-diff').value;
  
//   if (!title || !desc) { showNotif('⚠️', 'Please enter title and description!'); return; }

//   try {
//     const response = await fetch('/api/challenges/create/', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
//       body: JSON.stringify({ title, desc, duration, difficulty })
//     });
//     const data = await response.json();
    
//     if (data.success) {
//       closeModal('modal-challenge');
//       document.getElementById('ch-title').value = ''; // Reset form
//       document.getElementById('ch-desc').value = '';
//       showNotif('🎉', data.message);
//       triggerConfetti();
//       initChallenges();
//     }
//   } catch (e) { showNotif('❌', 'Error saving challenge.'); }
// }

// async function deleteChallenge(challengeId) {
//   if (!confirm("Are you sure you want to delete this personal challenge?")) return;
//   try {
//     const response = await fetch('/api/challenges/delete/', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
//       body: JSON.stringify({ challenge_id: challengeId })
//     });
//     const data = await response.json();
//     if (data.success) {
//       showNotif('🗑️', data.message);
//       initChallenges(); 
//     }
//   } catch (e) { showNotif('❌', 'Error deleting challenge.'); }
// }
// Function for the < > Duration buttons
// function changeDuration(step) {
//     const input = document.getElementById('ch-dur');
//     let val = parseInt(input.value) + step;
//     if (val < 1) val = 1; // Minimum 1 day
//     if (val > 365) val = 365; // Max 1 year
//     input.value = val;
// }

// async function initChallenges() {
//   const container = document.getElementById('challenges-list');
//   if (!container) return; 
  
//   container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-secondary);">Syncing active environment targets...</div>';

//   try {
//     const response = await fetch('/api/challenges/?t=' + new Date().getTime(), { cache: "no-store" });
//     const data = await response.json();
    
//     if (data.success) {
//       container.innerHTML = ''; 
//       if (data.challenges.length === 0) {
//         container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-muted);">No active targets published yet.</div>';
//         return;
//       }
      
//       data.challenges.forEach(c => {
//         const badgeClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' }[c.difficulty] || 'badge-easy';
//         const scopeLabel = c.is_global ? '🌍 Global Target' : '🔒 Personal Goal';
        
//         const participantHTML = c.is_global 
//             ? `<span style="font-size:.75rem;color:var(--text-secondary);">🔥 ${c.participants.toLocaleString()} joined</span>` 
//             : ``; 
            
//         // BUG 1 FIXED: Delete Button rendered prominently if the user is the creator
//         // 100% BULLETPROOF LOGIC: 
//         // If it is NOT a global challenge, it is yours. Show the button!
//         const deleteBtnHTML = (!c.is_global)
//             ? `<button onclick="deleteChallenge(${c.id})" style="background:rgba(255, 107, 107, 0.1); border:1px solid #ff6b6b; color:#ff6b6b; border-radius:5px; cursor:pointer; padding: 3px 8px; font-size:0.8rem; margin-left:10px;" title="Delete Challenge">🗑️ Delete</button>` 
//             : '';

//         container.innerHTML += `
//           <div class="challenge-card" style="position:relative;">
//             <div style="position:absolute; top: 12px; right: 15px; display:flex; align-items:center;">
//                 <div style="font-size: 0.7rem; padding: 3px 8px; background: rgba(255,255,255,0.05); border-radius: 20px; color: var(--text-secondary); border: 1px solid var(--glass-border);">${scopeLabel}</div>
//                 ${deleteBtnHTML}
//             </div>

//             <div class="challenge-img"><span style="font-size:3.5rem;position:relative;z-index:1;">${c.emoji}</span></div>
//             <div class="challenge-body">
//               <div class="challenge-title" style="margin-top:0.5rem;">${c.title}</div>
//               <div class="challenge-desc">${c.desc}</div>
              
//               <div class="challenge-meta" style="margin-top:0.8rem; margin-bottom:0.8rem; display: flex; align-items: center; justify-content: space-between;">
//                 <span class="challenge-badge ${badgeClass}">${c.difficulty}</span>
//                 ${participantHTML}
//               </div>
              
//               ${c.joined ? `
//                 <div class="challenge-progress-label"><span>Current Progress</span><span style="color:var(--emerald); font-weight:600;">${c.progress}%</span></div>
//                 <div class="progress-track" style="margin-bottom:0.8rem;"><div class="progress-fill" style="width:0%" data-w="${c.progress}%"></div></div>
//               ` : ''}
              
//               <div class="countdown" style="font-size:0.8rem; color:var(--text-muted); margin-bottom:1rem;">⏱ ${c.days_remaining} days remaining</div>
              
//               <button class="join-btn ${c.joined ? 'joined' : ''}" style="width:100%; font-weight:500;" onclick="toggleJoinChallenge(${c.id})">
//                 ${c.joined ? 'Quit Challenge' : 'Join Challenge'}
//               </button>
//             </div>
//           </div>`;
//       });
//       setTimeout(() => { document.querySelectorAll('.progress-fill').forEach(b => { b.style.width = b.dataset.w; }); }, 120);
//     }
//   } catch (error) {
//     container.innerHTML = '<div style="text-align:center; padding: 2rem; color:#ff6b6b;">Failed to load challenges.</div>';
//   }
// }

// async function toggleJoinChallenge(challengeId) {
//   try {
//     const response = await fetch('/api/challenges/toggle/', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
//       body: JSON.stringify({ challenge_id: challengeId })
//     });
//     const data = await response.json();
//     if (data.success) {
//       if (data.joined) { showNotif('🏆', 'Challenge Joined!'); triggerConfetti(); } 
//       else { showNotif('ℹ️', 'Challenge Quit.'); }
//       initChallenges();
//     }
//   } catch (e) { showNotif('❌', 'Error updating status.'); }
// }

// async function submitChallenge() {
//   const title = document.getElementById('ch-title').value.trim();
//   const desc = document.getElementById('ch-desc').value.trim();
//   const duration_days = document.getElementById('ch-dur').value;
//   const difficulty = document.getElementById('ch-diff').value;
//   const emoji = document.getElementById('ch-emoji').value.trim() || '🚩'; // Pull the emoji!
  
//   if (!title || !desc) { showNotif('⚠️', 'Please enter title and description!'); return; }

//   try {
//     const response = await fetch('/api/challenges/create/', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
//       body: JSON.stringify({ title, desc, duration_days, difficulty, emoji })
//     });
//     const data = await response.json();
    
//     if (data.success) {
//       closeModal('modal-challenge');
//       document.getElementById('ch-title').value = '';
//       document.getElementById('ch-desc').value = '';
//       document.getElementById('ch-dur').value = '7'; // Reset counter
//       document.getElementById('ch-emoji').value = '🌱'; // Reset emoji
//       showNotif('🎉', data.message);
//       triggerConfetti();
//       initChallenges();
//     }
//   } catch (e) { showNotif('❌', 'Error saving challenge.'); }
// }

// async function deleteChallenge(challengeId) {
//   if (!confirm("Are you sure you want to delete this personal challenge?")) return;
//   try {
//     const response = await fetch('/api/challenges/delete/', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
//       body: JSON.stringify({ challenge_id: challengeId })
//     });
//     const data = await response.json();
//     if (data.success) {
//       showNotif('🗑️', data.message);
//       initChallenges(); 
//     }
//   } catch (e) { showNotif('❌', 'Error deleting challenge.'); }
// }
/* ======================================================
   CHALLENGES LOGIC
   ====================================================== */
function changeDuration(step) {
    const input = document.getElementById('ch-dur');
    let val = parseInt(input.value) + step;
    if (val < 1) val = 1; 
    if (val > 365) val = 365; 
    input.value = val;
}

async function initChallenges() {
  const container = document.getElementById('challenges-list');
  if (!container) return; 
  
  container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-secondary);">Syncing active environment targets...</div>';

  try {
    const response = await fetch('/api/challenges/?t=' + new Date().getTime(), { cache: "no-store" });
    const data = await response.json();
    
    if (data.success) {
      container.innerHTML = ''; 
      if (data.challenges.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-muted);">No active targets published yet.</div>';
        return;
      }
      
      data.challenges.forEach(c => {
        const badgeClass = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' }[c.difficulty] || 'badge-easy';
        const scopeLabel = c.is_global ? '🌍 Global Target' : '🔒 Personal Goal';
        
        const participantHTML = c.is_global 
            ? `<span style="font-size:.75rem;color:var(--text-secondary);">🔥 ${c.participants.toLocaleString()} joined</span>` 
            : ``; 
            
        // THE BULLETPROOF DELETE BUTTON LOGIC
        const deleteBtnHTML = (!c.is_global)
            ? `<button onclick="deleteChallenge(${c.id})" class="challenge-delete-btn" title="Delete Challenge">Delete</button>` 
            : '';

        container.innerHTML += `
          <div class="challenge-card">
            <div class="challenge-top-badges">
                <div class="challenge-scope-pill">${scopeLabel}</div>
                ${deleteBtnHTML}
            </div>

            <div class="challenge-img"><span style="font-size:3.4rem;position:relative;z-index:1;">${c.emoji}</span></div>
            <div class="challenge-body">
              <div class="challenge-title">${c.title}</div>
              <div class="challenge-desc">${c.desc}</div>
              
              <div class="challenge-meta">
                <span class="challenge-badge ${badgeClass}">${c.difficulty}</span>
                ${participantHTML}
              </div>
              
              ${c.joined ? `
                <div class="challenge-progress-label"><span>Current Progress</span><span style="color:var(--emerald); font-weight:700;">${c.progress}%</span></div>
                <div class="progress-track"><div class="progress-fill" style="width:0%" data-w="${c.progress}%"></div></div>
              ` : ''}
              
              <div class="countdown">⏱ ${c.days_remaining} days remaining</div>
              
              <button class="join-btn ${c.joined ? 'joined' : ''}" onclick="toggleJoinChallenge(${c.id})">
                ${c.joined ? 'Quit Challenge' : 'Join Challenge'}
              </button>
            </div>
          </div>`;
      });
      setTimeout(() => { document.querySelectorAll('.progress-fill').forEach(b => { b.style.width = b.dataset.w; }); }, 120);
    }
  } catch (error) {
    container.innerHTML = '<div style="text-align:center; padding: 2rem; color:#ff6b6b;">Failed to load challenges.</div>';
  }
}

async function toggleJoinChallenge(challengeId) {
  try {
    const response = await fetch('/api/challenges/toggle/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ challenge_id: challengeId })
    });
    const data = await response.json();
    if (data.success) {
      if (data.joined) { showNotif('🏆', 'Challenge Joined!'); if(typeof triggerConfetti === 'function') triggerConfetti(); } 
      else { showNotif('ℹ️', 'Challenge Quit.'); }
      initChallenges();
    }
  } catch (e) { showNotif('❌', 'Error updating status.'); }
}

async function submitChallenge() {
  const title = document.getElementById('ch-title').value.trim();
  const desc = document.getElementById('ch-desc').value.trim();
  const duration_days = document.getElementById('ch-dur').value;
  const difficulty = document.getElementById('ch-diff').value;
  const emoji = document.getElementById('ch-emoji').value.trim() || '🚩'; 
  
  if (!title || !desc) { showNotif('⚠️', 'Please enter title and description!'); return; }

  try {
    const response = await fetch('/api/challenges/create/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ title, desc, duration_days, difficulty, emoji })
    });
    const data = await response.json();
    
    if (data.success) {
      if(typeof closeModal === 'function') closeModal('modal-challenge');
      document.getElementById('ch-title').value = '';
      document.getElementById('ch-desc').value = '';
      document.getElementById('ch-dur').value = '7'; 
      document.getElementById('ch-emoji').value = '🌱'; 
      showNotif('🎉', data.message);
      if(typeof triggerConfetti === 'function') triggerConfetti();
      initChallenges();
    }
  } catch (e) { showNotif('❌', 'Error saving challenge.'); }
}

async function deleteChallenge(challengeId) {
  if (!confirm("Are you sure you want to delete this personal challenge?")) return;
  try {
    const response = await fetch('/api/challenges/delete/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCSRFToken() },
      body: JSON.stringify({ challenge_id: challengeId })
    });
    const data = await response.json();
    if (data.success) {
      showNotif('🗑️', data.message);
      initChallenges(); 
    } else {
      showNotif('❌', data.message);
    }
  } catch (e) { showNotif('❌', 'Error deleting challenge.'); }
}


// /* -------- AWARENESS (awareness.html) -------- */
// function initAwareness() {
//   state.awareness = [
//     { emoji: '\uD83C\uDF0A', title: 'Ocean Plastic Crisis', desc: 'Over 8 million tonnes of plastic enter our oceans every year. Learn how microplastics are affecting marine ecosystems.' },
//     { emoji: '\uD83C\uDF21\uFE0F', title: 'Global Temperature Rising', desc: "Earth's average temperature has risen by 1.1\u00B0C since the pre-industrial era. The consequences are already visible worldwide." },
//     { emoji: '\uD83C\uDF33', title: 'Deforestation Alert', desc: 'We lose around 15 billion trees every year. Forests are critical carbon sinks and home to 80% of land biodiversity.' },
//     { emoji: '\u2600\uFE0F', title: 'Solar Revolution', desc: 'Solar energy capacity has grown 100x in the past decade. Discover how renewable energy is transforming the power grid.' },
//     { emoji: '\uD83D\uDC1D', title: 'Bee Population Decline', desc: 'Bee populations have dropped by 30% in recent years. These pollinators are essential for 70% of our food crops.' },
//     { emoji: '\uD83D\uDCA7', title: 'Fresh Water Scarcity', desc: "Only 3% of Earth's water is fresh. By 2025, 2 billion people may face severe water shortages. Conservation is urgent." },
//   ];
//   renderAwareness();
//   initTicker();
// }
// function renderAwareness() {
//   const list = document.getElementById('awareness-list');
//   if (!list) return;
//   list.innerHTML = '';
//   state.awareness.forEach(a => {
//     const div = document.createElement('div');
//     div.className = 'awareness-card';
//     div.innerHTML = `
//       <div class="awareness-img"><span>${a.emoji}</span></div>
//       <div class="awareness-body">
//         <div class="awareness-title">${a.title}</div>
//         <div class="awareness-desc">${a.desc}</div>
//         <button class="read-more" onclick="showNotif('\uD83D\uDCD6','Full article opening...')">Read More ➡️</button>
//       </div>`;
//     list.appendChild(div);
//   });
// }
// function submitAwareness() {
//   const title = document.getElementById('aw-title').value.trim();
//   const desc = document.getElementById('aw-desc').value.trim();
//   if (!title || !desc) { showNotif('\u26A0\uFE0F', 'Please fill in all fields!'); return; }
//   state.awareness.unshift({ emoji: '\uD83D\uDCE2', title, desc });
//   renderAwareness();
//   closeModal('modal-awareness');
//   showNotif('\u2705', 'Awareness post published!');
// }
/* -------- AWARENESS (awareness.html) -------- */
/* -------- FETCH & RENDER DYNAMIC AWARENESS CARD INSIGHTS -------- */
async function initAwareness() {
  const container = document.getElementById('awareness-list');
  if (!container) return; // Only runs on the Awareness page
  
  container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-secondary);">Gathering elite green insights...</div>';

  try {
    const response = await fetch('/api/awareness/articles/?t=' + new Date().getTime(), { cache: "no-store" });
    const data = await response.json();
    
    if (data.success && data.articles.length > 0) {
      container.innerHTML = ''; // Wipe loading indicator
      
      data.articles.forEach(art => {
        container.innerHTML += `
          <div class="awareness-card">
            <div>
              <span class="awareness-date">${art.timestamp}</span>
              <h3 class="awareness-title">${art.title}</h3>
              <p class="awareness-desc">${art.content}</p>
            </div>
            <a href="${art.source_link}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="width:100%;">Read Article →</a>
          </div>
        `;
      });
    } else {
      container.innerHTML = '<div style="text-align:center; padding: 2rem; color:var(--text-muted);">No insights tracked yet. Head to the Django Admin panel to publish your first post!</div>';
    }
  } catch (error) {
    console.error("Error loading awareness insights:", error);
    container.innerHTML = '<div style="text-align:center; padding: 2rem; color:#ff6b6b;">Could not fetch latest environmental insights.</div>';
  }
}

/* -------- TICKER -------- */
function initTicker() {
  const tip = ECO_TIPS[Math.floor(Math.random() * ECO_TIPS.length)];
  const el = document.getElementById('ticker-text');
  if (el) el.textContent = tip;
}

/* -------- TICKER -------- */
function initTicker() {
  const tip = ECO_TIPS[Math.floor(Math.random() * ECO_TIPS.length)];
  const el = document.getElementById('ticker-text');
  if (el) el.textContent = tip;
}

/* -------- COUNTER ANIMATION -------- */
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    let current = 0;
    const step = target / 80;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current).toLocaleString();
    }, 20);
  });
}

/* -------- PARTICLES -------- */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const particles = [];
  for (let i = 0; i < 40; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 3 + 1,
      dx: (Math.random() - 0.5) * 0.5,
      dy: -Math.random() * 0.5 - 0.2,
      alpha: Math.random() * 0.5 + 0.1,
    });
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,200,150,${p.alpha})`;
      ctx.fill();
      p.x += p.dx; p.y += p.dy;
      if (p.y < 0) { p.y = canvas.height; p.x = Math.random() * canvas.width; }
      if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
    });
    requestAnimationFrame(draw);
  }
  draw();
  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}

/* -------- SCROLL PROGRESS -------- */
window.addEventListener('scroll', () => {
  const el = document.getElementById('scroll-progress');
  const h = document.documentElement;
  const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  if (el) el.style.width = pct + '%';
});

/* -------- LOADING SCREEN -------- */
function hideLoading() {
  const loading = document.getElementById('loading');
  if (!loading) return;
  loading.style.opacity = '0';
  setTimeout(() => { loading.style.display = 'none'; }, 500);
}

/* -------- PAGE INIT -------- */
window.addEventListener('load', () => {
  loadTheme();
  initParticles();
  hideLoading();
  animateCounters();
  // Dashboard periodic tips
  const dashPage = document.querySelector('.dash-layout');
  if (dashPage) {
    initUserUI();
    setInterval(() => {
      const tips = ['\uD83D\uDCA7 Save water \u2014 take shorter showers!','\uD83D\uDEB6 Walk instead of driving short distances!','\uD83C\uDF31 Eat more plant-based meals this week!'];
      showNotif('\uD83C\uDF3F', tips[Math.floor(Math.random() * tips.length)]);
    }, 30000);
  }
});

// 6. Toggle Comments Visibility
function toggleComments(postId) {
  const box = document.getElementById(`comment-box-${postId}`);
  if (box.style.display === 'none') {
    box.style.display = 'block'; // Show it
  } else {
    box.style.display = 'none';  // Hide it
  }
}