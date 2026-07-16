(function () {
  // ---------- Sidebar toggle (mobile) ----------
  const sidebar = document.getElementById('admin-sidebar');
  const toggle = document.getElementById('admin-sidebar-toggle');
  const overlay = document.getElementById('sidebar-overlay');

  function openSidebar() {
    sidebar.classList.remove('-translate-x-full');
    overlay.classList.remove('hidden');
  }
  function closeSidebar() {
    sidebar.classList.add('-translate-x-full');
    overlay.classList.add('hidden');
  }

  if (toggle && sidebar && overlay) {
    toggle.addEventListener('click', () => {
      sidebar.classList.contains('-translate-x-full') ? openSidebar() : closeSidebar();
    });
    overlay.addEventListener('click', closeSidebar);
  }

  // ---------- Confirm before destructive form submits ----------
  document.querySelectorAll('form[data-confirm]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      if (!window.confirm(form.getAttribute('data-confirm'))) {
        e.preventDefault();
      }
    });
  });

  // ---------- Auto-dismiss flash alerts ----------
  setTimeout(() => {
    document.querySelectorAll('#admin-flash .admin-alert').forEach((el) => {
      el.style.transition = 'opacity 0.4s ease';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 400);
    });
  }, 5000);
})();
