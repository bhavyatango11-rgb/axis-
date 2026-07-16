(function () {
  if (!window.Swiper) return;

  const testimonialEl = document.querySelector('.testimonial-swiper');
  if (testimonialEl) {
    // eslint-disable-next-line no-new
    new Swiper(testimonialEl, {
      slidesPerView: 1,
      spaceBetween: 24,
      loop: true,
      autoplay: { delay: 5000, disableOnInteraction: false },
      pagination: { el: testimonialEl.querySelector('.swiper-pagination'), clickable: true },
      breakpoints: {
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      },
      a11y: { enabled: true },
    });
  }
})();
