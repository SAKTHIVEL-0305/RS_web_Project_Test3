/**
 * =========================================
 * ATELIER CÉLESTE — Shared Script (script.js)
 * =========================================
 * Shared auth helpers, utilities, and global functions
 * used across all pages of the website.
 */

/* ===================================
   AUTH UTILITIES
   =================================== */

/**
 * Logout the currently logged-in user
 * Clears session and redirects to home
 */
function logoutUser() {
  localStorage.removeItem('ac_loggedIn');
  window.location.href = 'index.html';
}

/**
 * Protect a page — redirect to login if not authenticated
 * Call this at the top of protected pages
 */
function requireAuth() {
  const user = JSON.parse(localStorage.getItem('ac_loggedIn') || 'null');
  if (!user) {
    window.location.href = 'login.html';
    return false;
  }
  return user;
}

/**
 * Get the currently logged-in user object
 * Returns null if not logged in
 */
function getCurrentUser() {
  return JSON.parse(localStorage.getItem('ac_loggedIn') || 'null');
}

/* ===================================
   VALIDATION UTILITIES
   =================================== */

/**
 * Validate an email address format
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Validate a 10-digit phone number
 * Strips spaces before checking
 * @param {string} phone
 * @returns {boolean}
 */
function isValidPhone(phone) {
  return /^\d{10}$/.test(phone.replace(/\s/g, ''));
}

/**
 * Check password strength
 * Returns: { score: 0-4, label, color }
 * @param {string} password
 */
function checkPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*(),.?":{}|<>_\-]/.test(password)) score++;

  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'];

  return {
    score,
    isValid: score >= 3,
    label: labels[score] || 'Very Weak',
    color: colors[score] || '#ef4444'
  };
}

/* ===================================
   LOCALSTORAGE HELPERS
   =================================== */

/**
 * Safely get and parse a JSON item from localStorage
 * @param {string} key
 * @param {*} fallback — returned if key is missing
 */
function lsGet(key, fallback = null) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

/**
 * Safely stringify and set a JSON item in localStorage
 * @param {string} key
 * @param {*} value
 */
function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn('localStorage write failed:', e);
    return false;
  }
}

/* ===================================
   DESIGN HISTORY UTILITIES
   =================================== */

/**
 * Get all saved design submissions
 * @returns {Array}
 */
function getDesignHistory() {
  return lsGet('ac_designHistory', []);
}

/**
 * Save a new design submission to history
 * Keeps max 20 entries; newest first
 * @param {Object} entry
 */
function saveDesignEntry(entry) {
  const history = getDesignHistory();
  history.unshift({ ...entry, id: Date.now(), timestamp: new Date().toISOString() });
  if (history.length > 20) history.pop();
  lsSet('ac_designHistory', history);
}

/**
 * Delete a design history entry by index
 * @param {number} idx
 */
function deleteDesignEntry(idx) {
  const history = getDesignHistory();
  history.splice(idx, 1);
  lsSet('ac_designHistory', history);
}

/* ===================================
   UI UTILITIES
   =================================== */

/**
 * Show a toast notification
 * @param {string} message
 * @param {string} type — 'success' | 'error' | 'info'
 * @param {number} duration — ms
 */
function showToast(message, type = 'info', duration = 3000) {
  const existing = document.getElementById('acToast');
  if (existing) existing.remove();

  const colors = {
    success: { bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', text: '#10b981', icon: '✓' },
    error:   { bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.3)',  text: '#ef4444', icon: '⚠' },
    info:    { bg: 'rgba(14,165,233,0.1)', border: 'rgba(14,165,233,0.3)', text: '#0ea5e9', icon: 'ℹ' }
  };
  const c = colors[type] || colors.info;

  const toast = document.createElement('div');
  toast.id = 'acToast';
  toast.style.cssText = `
    position:fixed;bottom:2rem;right:2rem;
    background:rgba(255,255,255,0.9);
    backdrop-filter:blur(20px);
    border:1px solid ${c.border};
    border-radius:14px;padding:1rem 1.4rem;
    display:flex;align-items:center;gap:0.75rem;
    font-family:'DM Sans',sans-serif;font-size:0.88rem;
    color:${c.text};z-index:99999;
    box-shadow:0 8px 30px rgba(0,0,0,0.12);
    animation:toastIn 0.4s cubic-bezier(0.4,0,0.2,1);
  `;
  toast.innerHTML = `<span style="font-weight:600;">${c.icon}</span><span>${message}</span>`;

  const style = document.createElement('style');
  style.textContent = `@keyframes toastIn{from{opacity:0;transform:translateY(20px) scale(0.95)}to{opacity:1;transform:translateY(0) scale(1)}}`;
  document.head.appendChild(style);
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'all 0.4s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

/**
 * Format a date as "15 Mar 2025"
 * @param {string} iso — ISO date string
 */
function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

/**
 * Truncate text to N characters with ellipsis
 * @param {string} text
 * @param {number} n
 */
function truncate(text, n = 100) {
  return text.length > n ? text.slice(0, n) + '...' : text;
}

/* ===================================
   SCROLL ANIMATIONS
   =================================== */

/**
 * Simple IntersectionObserver-based reveal
 * Adds .visible class when element enters viewport
 * Usage: Apply .reveal class to elements you want animated
 */
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ===================================
   INITIALIZE ON DOM READY
   =================================== */

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();

  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Counter animation for stat numbers
  document.querySelectorAll('.stat-num, [data-count]').forEach(el => {
    const target = parseInt(el.dataset.count || el.textContent);
    if (isNaN(target)) return;
    const suffix = el.textContent.replace(/\d/g, '');
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      el.textContent = Math.round(current) + suffix;
      if (current >= target) clearInterval(timer);
    }, 16);
  });
});

/* ===================================
   RIPPLE EFFECT (Global)
   Attach to any element with .ripple class
   =================================== */
document.addEventListener('click', (e) => {
  const target = e.target.closest('.ripple');
  if (!target) return;

  const circle = document.createElement('span');
  const rect = target.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const size = Math.max(rect.width, rect.height) * 2;

  circle.style.cssText = `
    position:absolute;top:${y - size/2}px;left:${x - size/2}px;
    width:${size}px;height:${size}px;
    background:rgba(255,255,255,0.3);border-radius:50%;
    transform:scale(0);animation:ripple 0.6s linear;
    pointer-events:none;
  `;

  if (!document.getElementById('rippleStyle')) {
    const s = document.createElement('style');
    s.id = 'rippleStyle';
    s.textContent = '@keyframes ripple{to{transform:scale(2);opacity:0}}';
    document.head.appendChild(s);
  }

  target.style.position = 'relative';
  target.style.overflow = 'hidden';
  target.appendChild(circle);
  setTimeout(() => circle.remove(), 700);
});
