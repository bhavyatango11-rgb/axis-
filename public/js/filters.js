(function () {
  const form = document.getElementById('property-filter-form');
  if (!form) return;

  // Auto-submit whenever a dropdown changes, for a snappier filtering experience.
  form.querySelectorAll('select').forEach((select) => {
    select.addEventListener('change', () => form.submit());
  });
})();
