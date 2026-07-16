(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const submitBtn = document.getElementById('contact-submit');
  const statusEl = document.getElementById('form-status');

  function clearFieldErrors() {
    form.querySelectorAll('.field-error').forEach((el) => el.classList.remove('field-error'));
    form.querySelectorAll('.field-error-message').forEach((el) => el.remove());
  }

  function showFieldErrors(errors) {
    errors.forEach((err) => {
      const field = form.querySelector(`[name="${err.field}"]`);
      if (!field) return;
      field.classList.add('field-error');
      const msg = document.createElement('p');
      msg.className = 'field-error-message text-xs text-red-500 mt-1';
      msg.textContent = err.message;
      field.parentElement.appendChild(msg);
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFieldErrors();

    const originalLabel = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Sending...</span>';

    try {
      const formData = new FormData(form);
      const payload = Object.fromEntries(formData.entries());

      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.errors) showFieldErrors(data.errors);
        window.showToast(data.message || 'Something went wrong. Please try again.', 'error');
        return;
      }

      window.showToast(data.message, 'success');
      form.reset();
      if (statusEl) {
        statusEl.textContent = data.message;
        statusEl.classList.remove('hidden');
      }
    } catch (err) {
      window.showToast('Network error. Please check your connection and try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
      if (window.lucide) window.lucide.createIcons();
    }
  });
})();
