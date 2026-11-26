import gsap from 'gsap';
import { createIcons, icons } from 'lucide';

export function initCapacitacoesHub() {
  const hub = document.getElementById('capacitacoes-hub');
  if (!hub) return;

  const tabs = hub.querySelectorAll('[data-filter-tab]');
  const searchInput = hub.querySelector('#capacitacoes-search');
  const searchClear = hub.querySelector('#capacitacoes-search-clear');
  const cardsContainer = hub.querySelector('#capacitacoes-cards');
  const cards = [...hub.querySelectorAll('.capacitacao-card')];
  const countBadge = hub.querySelector('#capacitacoes-count');
  const emptyState = hub.querySelector('#capacitacoes-empty');
  const emptyResetBtn = hub.querySelector('#capacitacoes-empty-reset');

  const carouselControls = hub.querySelector('#carousel-controls');
  const prevBtn = hub.querySelector('#carousel-prev');
  const nextBtn = hub.querySelector('#carousel-next');
  const dotsContainer = hub.querySelector('#carousel-dots');
  const counterCurrent = hub.querySelector('#carousel-current');
  const counterTotal = hub.querySelector('#carousel-total');

  const modeCarouselBtn = hub.querySelector('#view-mode-carousel');
  const modeGridBtn = hub.querySelector('#view-mode-grid');

  let activeCategory = 'saude';
  let searchQuery = '';
  let viewMode = window.innerWidth < 768 ? 'carousel' : 'grid';
  let activeCardIndex = 0;

  const initialHash = window.location.hash.toLowerCase();
  if (initialHash === '#educacao') {
    activeCategory = 'educacao';
  } else if (initialHash === '#todas' || initialHash === '#capacitacoes') {
    activeCategory = 'todas';
  } else if (initialHash === '#saude') {
    activeCategory = 'saude';
  }

  function setViewMode(mode) {
    viewMode = mode;
    if (viewMode === 'carousel') {
      cardsContainer.classList.remove('grid', 'grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3', 'gap-6');
      cardsContainer.classList.add('flex', 'overflow-x-auto', 'snap-x', 'snap-mandatory', 'gap-5', 'pb-4', 'pt-1', 'no-scrollbar', 'scroll-smooth');
      cards.forEach((card) => {
        card.classList.add('flex-shrink-0', 'w-[86vw]', 'sm:w-[360px]', 'snap-center');
      });
      carouselControls?.classList.remove('hidden');
      modeCarouselBtn?.classList.add('bg-brand-navy', 'text-white');
      modeCarouselBtn?.classList.remove('text-slate-500');
      modeGridBtn?.classList.remove('bg-brand-navy', 'text-white');
      modeGridBtn?.classList.add('text-slate-500');
      updateCarouselUI();
    } else {
      cardsContainer.classList.remove('flex', 'overflow-x-auto', 'snap-x', 'snap-mandatory', 'gap-5', 'pb-4', 'pt-1', 'no-scrollbar', 'scroll-smooth');
      cardsContainer.classList.add('grid', 'grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3', 'gap-6');
      cards.forEach((card) => {
        card.classList.remove('flex-shrink-0', 'w-[86vw]', 'sm:w-[360px]', 'snap-center');
      });
      carouselControls?.classList.add('hidden');
      modeGridBtn?.classList.add('bg-brand-navy', 'text-white');
      modeGridBtn?.classList.remove('text-slate-500');
      modeCarouselBtn?.classList.remove('bg-brand-navy', 'text-white');
      modeCarouselBtn?.classList.add('text-slate-500');
    }
  }

  function filterCards(animate = true) {
    const term = searchQuery.trim().toLowerCase();
    const visibleCards = [];

    cards.forEach((card) => {
      const category = card.getAttribute('data-category');
      const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
      const text = card.textContent.toLowerCase();

      const matchesCategory = activeCategory === 'todas' || category === activeCategory;
      const matchesSearch = !term || title.includes(term) || text.includes(term);

      if (matchesCategory && matchesSearch) {
        visibleCards.push(card);
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });

    if (animate && visibleCards.length > 0) {
      gsap.fromTo(
        visibleCards,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.32, stagger: 0.03, ease: 'power2.out', overwrite: 'auto' }
      );
    } else {
      visibleCards.forEach((card) => {
        card.style.opacity = '1';
        card.style.transform = 'none';
      });
    }

    const visibleCount = visibleCards.length;
    if (countBadge) {
      countBadge.textContent = `${visibleCount} ${visibleCount === 1 ? 'programa' : 'programas'}`;
    }

    if (emptyState) {
      if (visibleCount === 0) {
        emptyState.classList.remove('hidden');
        emptyState.classList.add('flex');
        carouselControls?.classList.add('hidden');
      } else {
        emptyState.classList.add('hidden');
        emptyState.classList.remove('flex');
        if (viewMode === 'carousel') carouselControls?.classList.remove('hidden');
      }
    }

    cardsContainer?.scrollTo({ left: 0, behavior: 'smooth' });
    activeCardIndex = 0;
    renderDots(visibleCount);
    updateCarouselCounter(visibleCount > 0 ? 1 : 0, visibleCount);
  }

  function setActiveTab(category, animate = true) {
    activeCategory = category;
    tabs.forEach((tab) => {
      const isActive = tab.getAttribute('data-filter-tab') === activeCategory;
      tab.classList.toggle('bg-brand-navy', isActive);
      tab.classList.toggle('text-white', isActive);
      tab.classList.toggle('bg-transparent', !isActive);
      tab.classList.toggle('text-slate-600', !isActive);
      tab.classList.toggle('hover:text-brand-navy', !isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });

    filterCards(animate);
  }

  function renderDots(totalVisible) {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    if (totalVisible <= 1) return;

    for (let i = 0; i < totalVisible; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
        i === activeCardIndex ? 'w-6 bg-brand-navy' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
      }`;
      dot.setAttribute('aria-label', `Ir para item ${i + 1}`);
      dot.addEventListener('click', () => scrollToCard(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateDots(index) {
    if (!dotsContainer) return;
    dotsContainer.querySelectorAll('button').forEach((dot, i) => {
      dot.className =
        i === index
          ? 'h-1.5 w-6 bg-brand-navy rounded-full transition-all duration-300'
          : 'h-1.5 w-1.5 bg-slate-300 hover:bg-slate-400 rounded-full transition-all duration-300';
    });
  }

  function updateCarouselCounter(current, total) {
    if (counterCurrent) counterCurrent.textContent = String(current).padStart(2, '0');
    if (counterTotal) counterTotal.textContent = String(total).padStart(2, '0');
  }

  function getVisibleCards() {
    return cards.filter((c) => !c.classList.contains('hidden'));
  }

  function scrollToCard(index) {
    const visibleCards = getVisibleCards();
    if (index < 0 || index >= visibleCards.length) return;
    activeCardIndex = index;
    const targetCard = visibleCards[index];
    if (targetCard && cardsContainer) {
      const containerLeft = cardsContainer.getBoundingClientRect().left;
      const cardLeft = targetCard.getBoundingClientRect().left;
      const offset = cardLeft - containerLeft + cardsContainer.scrollLeft;
      cardsContainer.scrollTo({ left: offset, behavior: 'smooth' });
    }
    updateDots(activeCardIndex);
    updateCarouselCounter(activeCardIndex + 1, visibleCards.length);
  }

  function updateCarouselUI() {
    const visibleCards = getVisibleCards();
    renderDots(visibleCards.length);
    updateCarouselCounter(visibleCards.length > 0 ? activeCardIndex + 1 : 0, visibleCards.length);
  }

  let isScrollingTimeout;
  cardsContainer?.addEventListener(
    'scroll',
    () => {
      if (viewMode !== 'carousel') return;
      clearTimeout(isScrollingTimeout);
      isScrollingTimeout = setTimeout(() => {
        const visibleCards = getVisibleCards();
        if (visibleCards.length === 0) return;
        const containerRect = cardsContainer.getBoundingClientRect();
        const containerCenter = containerRect.left + containerRect.width / 2;

        let closestIndex = 0;
        let smallestDistance = Infinity;

        visibleCards.forEach((card, idx) => {
          const cardRect = card.getBoundingClientRect();
          const cardCenter = cardRect.left + cardRect.width / 2;
          const distance = Math.abs(containerCenter - cardCenter);
          if (distance < smallestDistance) {
            smallestDistance = distance;
            closestIndex = idx;
          }
        });

        if (closestIndex !== activeCardIndex) {
          activeCardIndex = closestIndex;
          updateDots(activeCardIndex);
          updateCarouselCounter(activeCardIndex + 1, visibleCards.length);
        }
      }, 60);
    },
    { passive: true }
  );

  prevBtn?.addEventListener('click', () => {
    const visibleCards = getVisibleCards();
    scrollToCard(activeCardIndex > 0 ? activeCardIndex - 1 : visibleCards.length - 1);
  });

  nextBtn?.addEventListener('click', () => {
    const visibleCards = getVisibleCards();
    scrollToCard(activeCardIndex < visibleCards.length - 1 ? activeCardIndex + 1 : 0);
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      setActiveTab(tab.getAttribute('data-filter-tab'), true);
    });
  });

  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    searchClear?.classList.toggle('hidden', searchQuery.length === 0);
    filterCards(true);
  });

  searchClear?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    searchQuery = '';
    searchClear.classList.add('hidden');
    filterCards(true);
    searchInput?.focus();
  });

  emptyResetBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    searchQuery = '';
    searchClear?.classList.add('hidden');
    setActiveTab('todas', true);
  });

  modeCarouselBtn?.addEventListener('click', () => setViewMode('carousel'));
  modeGridBtn?.addEventListener('click', () => setViewMode('grid'));

  // Expandable Quick Topics Accordion on each card
  cards.forEach((card) => {
    const toggleBtn = card.querySelector('.btn-toggle-topics');
    const topicsContent = card.querySelector('.card-topics-content');
    const toggleIcon = card.querySelector('.topics-toggle-icon');

    if (toggleBtn && topicsContent) {
      toggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        toggleBtn.setAttribute('aria-expanded', String(!isExpanded));

        if (!isExpanded) {
          topicsContent.classList.remove('hidden');
          gsap.fromTo(topicsContent, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.3, ease: 'power2.out' });
          if (toggleIcon) toggleIcon.style.transform = 'rotate(180deg)';
          toggleBtn.querySelector('.topics-label').textContent = 'Ocultar tópicos';
        } else {
          gsap.to(topicsContent, {
            height: 0,
            opacity: 0,
            duration: 0.22,
            ease: 'power2.in',
            onComplete: () => topicsContent.classList.add('hidden'),
          });
          if (toggleIcon) toggleIcon.style.transform = 'rotate(0deg)';
          toggleBtn.querySelector('.topics-label').textContent = 'Ver tópicos';
        }
      });
    }
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#saude') setActiveTab('saude', true);
    else if (hash === '#educacao') setActiveTab('educacao', true);
    else if (hash === '#capacitacoes') setActiveTab('todas', true);
  });

  document.querySelectorAll('a[href="#saude"], a[href="/#saude"]').forEach((link) => {
    link.addEventListener('click', () => setActiveTab('saude', true));
  });

  document.querySelectorAll('a[href="#educacao"], a[href="/#educacao"]').forEach((link) => {
    link.addEventListener('click', () => setActiveTab('educacao', true));
  });

  document.querySelectorAll('a[href="#capacitacoes"], a[href="/#capacitacoes"]').forEach((link) => {
    link.addEventListener('click', () => setActiveTab('todas', true));
  });

  setViewMode(viewMode);
  setActiveTab(activeCategory, false);
  createIcons({ icons });
}
