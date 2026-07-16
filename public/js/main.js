(function () {
  // ---------- Loading screen ----------
  const loadingScreen = document.getElementById('loading-screen');
  const loadingBar = document.getElementById('loading-bar');
  if (loadingBar) requestAnimationFrame(() => { loadingBar.style.transition = 'width 0.4s ease'; loadingBar.style.width = '100%'; });
  window.addEventListener('load', () => {
    if (!loadingScreen) return;
    setTimeout(() => {
      loadingScreen.style.transition = 'opacity 0.4s ease';
      loadingScreen.style.opacity = '0';
      setTimeout(() => loadingScreen.remove(), 450);
    }, 250);
  });

  // ---------- Sticky header shrink + shadow ----------
  const header = document.getElementById('site-header');
  const onScrollHeader = () => {
    if (!header) return;
    if (window.scrollY > 24) {
      header.classList.add('bg-white/90', 'backdrop-blur-md', 'shadow-soft');
    } else {
      header.classList.remove('bg-white/90', 'backdrop-blur-md', 'shadow-soft');
    }
  };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  // ---------- Scroll progress bar ----------
  const progressBar = document.getElementById('scroll-progress');
  const onScrollProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${pct}%`;
  };
  onScrollProgress();
  window.addEventListener('scroll', onScrollProgress, { passive: true });

  // ---------- Back to top ----------
  const backToTop = document.getElementById('back-to-top');
  const onScrollBackToTop = () => {
    if (!backToTop) return;
    if (window.scrollY > 480) {
      backToTop.classList.remove('hidden');
      backToTop.classList.add('flex');
    } else {
      backToTop.classList.add('hidden');
      backToTop.classList.remove('flex');
    }
  };
  onScrollBackToTop();
  window.addEventListener('scroll', onScrollBackToTop, { passive: true });
  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ---------- Mobile menu ----------
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = !mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden');
      mobileToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileToggle.innerHTML = isOpen
        ? '<i data-lucide="menu" class="w-5 h-5"></i>'
        : '<i data-lucide="x" class="w-5 h-5"></i>';
      if (window.lucide) window.lucide.createIcons();
      document.body.style.overflow = isOpen ? '' : 'hidden';
    });
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileToggle.innerHTML = '<i data-lucide="menu" class="w-5 h-5"></i>';
      if (window.lucide) window.lucide.createIcons();
      document.body.style.overflow = '';
    }));
  }

  // ---------- FAQ accordion ----------
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('faq-open');
      item.parentElement.querySelectorAll('.faq-item.faq-open').forEach((el) => {
        if (el !== item) {
          el.classList.remove('faq-open');
          el.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('faq-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // ---------- Newsletter form (client-side confirmation only) ----------
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletter-email');
      if (input && input.value) {
        showToast('Thanks for subscribing! We will keep you updated.', 'success');
        newsletterForm.reset();
      }
    });
  }

  // ---------- Toast helper (shared globally) ----------
  window.showToast = function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i data-lucide="${type === 'success' ? 'check-circle-2' : 'alert-circle'}" class="w-5 h-5 ${type === 'success' ? 'text-emerald-500' : 'text-red-500'}"></i><span>${message}</span>`;
    container.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();
    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-8px)';
      setTimeout(() => toast.remove(), 320);
    }, 4200);
  };
})();
