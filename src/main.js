import './style.css';
import { initProgramCarousel } from './program-carousel.js';
import { initCapacitacoesHub } from './capacitacoes.js';
import { gsap as gs } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import { createIcons, icons } from 'lucide';

gs.registerPlugin(ScrollTrigger);

// Initialize Lucide Icons
createIcons({ icons });

// Initialize Lenis for fluid, single-loop smooth scrolling synced with GSAP
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lenis = prefersReducedMotion
  ? null
  : new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      infinite: false,
    });

if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gs.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gs.ticker.lagSmoothing(0);
}

// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

function setMobileMenuOpen(isOpen, restoreFocus = false) {
  if (!mobileMenuBtn || !mobileMenu) return;

  mobileMenu.classList.toggle('hidden', !isOpen);
  mobileMenu.classList.toggle('flex', isOpen);
  mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  mobileMenuBtn.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');

  if (restoreFocus) mobileMenuBtn.focus();
}

mobileMenuBtn?.addEventListener('click', () => {
  setMobileMenuOpen(mobileMenuBtn.getAttribute('aria-expanded') !== 'true');
});

document.querySelectorAll('#mobile-menu a').forEach((link) => {
  link.addEventListener('click', () => {
    setMobileMenuOpen(false);
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileMenuBtn?.getAttribute('aria-expanded') === 'true') {
    setMobileMenuOpen(false, true);
  }
});

window.matchMedia('(min-width: 1024px)').addEventListener('change', (event) => {
  if (event.matches) setMobileMenuOpen(false);
});

// Smooth scroll for internal anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    if (href === '#inicio') {
      e.preventDefault();
      if (lenis) lenis.scrollTo(0, { duration: 1.0 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetEl = document.querySelector(href);
    if (targetEl) {
      e.preventDefault();
      if (lenis) lenis.scrollTo(targetEl, { offset: -24, duration: 1.0 });
      else targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Smart Header scroll effect (fluid & non-jarring)
const header = document.getElementById('main-header');
let lastScrollY = window.scrollY;
const isTransparentHeader = header?.classList.contains('bg-transparent');

if (header && isTransparentHeader) {
  window.addEventListener(
    'scroll',
    () => {
      const currentScrollY = window.scrollY;
      const mobileOpen = mobileMenuBtn?.getAttribute('aria-expanded') === 'true';

      if (currentScrollY <= 40) {
        header.classList.remove('-translate-y-full', 'bg-white/95', 'backdrop-blur-md', 'shadow-soft', 'border-b', 'border-slate-100', 'py-2.5');
        header.classList.add('bg-transparent', 'py-4');
      } else if (currentScrollY > lastScrollY && currentScrollY > 140 && !mobileOpen) {
        header.classList.add('-translate-y-full');
      } else {
        header.classList.remove('-translate-y-full', 'bg-transparent', 'py-4');
        header.classList.add('bg-white/95', 'backdrop-blur-md', 'shadow-soft', 'border-b', 'border-slate-100', 'py-2.5');
      }

      lastScrollY = currentScrollY;
    },
    { passive: true }
  );
}

// Hide floating WhatsApp when contact or footer is visible
const floatingWhatsApp = document.querySelector('a.fixed[href^="https://wa.me/"]');
const contactSection = document.getElementById('contato');
const footer = document.querySelector('footer');

if (floatingWhatsApp && contactSection && footer) {
  const visibleContactAreas = new Set();
  const contactObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleContactAreas.add(entry.target);
      else visibleContactAreas.delete(entry.target);
    });
    floatingWhatsApp.style.opacity = visibleContactAreas.size ? '0' : '1';
    floatingWhatsApp.style.pointerEvents = visibleContactAreas.size ? 'none' : 'auto';
  });
  contactObserver.observe(contactSection);
  contactObserver.observe(footer);
}

// Fluid, understated animations
window.addEventListener('DOMContentLoaded', () => {
  if (!prefersReducedMotion) {
    // Hero entrance
    if (document.querySelector('.hero-title') && document.querySelector('.hero-img')) {
      const heroTl = gs.timeline({ defaults: { ease: 'power3.out' } });
      heroTl
        .fromTo('.hero-tag', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.1 })
        .fromTo('.hero-title', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75 }, '-=0.45')
        .fromTo('.hero-subtitle', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, '-=0.5')
        .fromTo('.hero-btn', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, '-=0.45')
        .fromTo('.hero-img', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, '-=0.6');
    }

    // Subtle one-time reveal on scroll (no jittery reverse)
    document.querySelectorAll('.reveal-up').forEach((el) => {
      gs.fromTo(
        el,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        }
      );
    });

    // Staggered grids
    document.querySelectorAll('.stagger-grid').forEach((grid) => {
      gs.fromTo(
        grid.children,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 86%',
            once: true,
          },
        }
      );
    });
  } else {
    document.querySelectorAll('.reveal-up, .reveal-fade').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  initProgramCarousel();
  initCapacitacoesHub();
});
