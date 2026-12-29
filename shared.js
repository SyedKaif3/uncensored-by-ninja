window.escapeHtml = function (str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

window.sanitizeUrl = function (rawUrl) {
  try {
    const parsed = new URL(String(rawUrl ?? ''), window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // Invalid URL
  }
  return '#';
};

// Copy Ollama Command Handler
document.addEventListener('click', async (event) => {
  const copyBtn = event.target.closest('.copy-cmd-btn');
  if (!copyBtn) return;

  const cmd = copyBtn.getAttribute('data-cmd');
  if (!cmd) return;

  try {
    await navigator.clipboard.writeText(cmd);
    const originalHtml = copyBtn.innerHTML;
    copyBtn.innerHTML = `
      <svg class="h-3.5 w-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
        <path d="M20 6 9 17l-5-5"/>
      </svg>
      <span class="text-emerald-400">Copied</span>
    `;
    copyBtn.classList.add('border-emerald-500/30', 'bg-emerald-500/10');

    setTimeout(() => {
      copyBtn.innerHTML = originalHtml;
      copyBtn.classList.remove('border-emerald-500/30', 'bg-emerald-500/10');
    }, 1800);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = cmd;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }
});

// External Link Confirmation Flow (Continue / Cancel panel below the button)
function closeAllConfirmPanels() {
  document.querySelectorAll('.link-confirm-slot').forEach((slot) => {
    slot.innerHTML = '';
  });
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('.external-link-trigger');
  if (trigger) {
    event.preventDefault();
    const slot =
      trigger.parentElement.querySelector('.link-confirm-slot') ||
      trigger.parentElement.parentElement?.querySelector('.link-confirm-slot');
    if (!slot) return;

    if (slot.innerHTML.trim() !== '') {
      slot.innerHTML = '';
      return;
    }

    closeAllConfirmPanels();

    const url = window.sanitizeUrl(trigger.getAttribute('data-url'));
    const label = trigger.getAttribute('data-label') || 'external site';

    slot.innerHTML = `
      <div class="confirm-panel flex items-center justify-between gap-2 text-xs" role="region" aria-label="Confirm external link">
        <span class="truncate text-zinc-400">Open ${window.escapeHtml(label)}?</span>
        <div class="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            class="confirm-cancel-btn rounded-lg border border-white/10 bg-transparent px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            Cancel
          </button>
          <a
            href="${window.escapeHtml(url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="confirm-continue-btn rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
          >
            Continue
          </a>
        </div>
      </div>
    `;
    return;
  }

  if (event.target.closest('.confirm-cancel-btn')) {
    closeAllConfirmPanels();
    return;
  }

  if (event.target.closest('.confirm-continue-btn')) {
    setTimeout(closeAllConfirmPanels, 150);
  }
});

// Scroll-reveal observer
function initScrollReveals() {
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if (!('IntersectionObserver' in window) || revealEls.length === 0) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
}

// Follow gate removed — site is always unlocked
function initFollowGate() {
  document.body.classList.add('gate-unlocked');
}

window.addEventListener('DOMContentLoaded', () => {
  initScrollReveals();
  initFollowGate();

  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
});

// Cursor spotlight tracking for model cards
document.addEventListener('pointermove', (event) => {
  const card = event.target.closest('.model-card');
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
  card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
});
