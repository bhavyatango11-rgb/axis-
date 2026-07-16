(function () {
  if (!window.gsap) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Hero entrance ----------
  const heroEls = document.querySelectorAll('[data-hero-el]');
  if (heroEls.length && !prefersReducedMotion) {
    gsap.set(heroEls, { opacity: 0, y: 24 });
    gsap.to(heroEls, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      delay: 0.3,
    });
  } else {
    gsap.set(heroEls, { opacity: 1, y: 0 });
  }

  // ---------- Scroll reveal ----------
  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const revealEls = document.querySelectorAll('[data-reveal]');

    if (prefersReducedMotion) {
      gsap.set(revealEls, { opacity: 1, y: 0 });
    } else {
      revealEls.forEach((el, i) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power2.out',
            delay: (i % 3) * 0.06,
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    }
  }
})();
