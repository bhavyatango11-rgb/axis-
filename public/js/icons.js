// Renders every <i data-lucide="..."> element into an inline SVG icon.
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) window.lucide.createIcons();
});
