// interactive.js — migliorie interattive per il sito
(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.addEventListener('DOMContentLoaded', () => {
        initMenu();
        initDropdowns();
        initModal();
        // ensure images are enhanced (lazy + reveal class) before the reveal observer runs
        enhanceImages();
        // initialize hero slider for the taglio images
        if (typeof initHeroSlider === 'function') initHeroSlider();
        initRevealOnScroll();
        initSmoothAnchors();
        initScrollToTop();
        initHeroParallax();
    });

    function initMenu() {
        const menuBtn = document.getElementById('menu-btn');
        const sidebar = document.getElementById('sidebar');
        if (!menuBtn || !sidebar) return;

        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', sidebar.classList.contains('open'));
        });

        document.addEventListener('click', (e) => {
            if (!sidebar.contains(e.target) && e.target !== menuBtn) {
                sidebar.classList.remove('open');
                menuBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    function initDropdowns() {
        document.querySelectorAll('.dropbtn').forEach((button) => {
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                const content = button.nextElementSibling;
                if (!content) return;
                const isOpen = content.classList.contains('open');
                closeAllDropdowns();
                if (!isOpen) {
                    content.classList.add('open');
                    button.setAttribute('aria-expanded', 'true');
                }
            });
        });
        document.addEventListener('click', closeAllDropdowns);

        function closeAllDropdowns() {
            document.querySelectorAll('.dropdown .dropdown-content').forEach((d) => d.classList.remove('open'));
            document.querySelectorAll('.dropbtn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
        }
    }

    function initCarousel() {
        return; // carousel removed — no .carousel element used
    }

    // Modal logic
    function initModal() {
        let modal = document.getElementById('modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal';
            modal.className = 'modal';
            const img = document.createElement('img');
            modal.appendChild(img);
            document.body.appendChild(modal);
        }
        modal.addEventListener('click', () => { modal.style.display = 'none'; closeImageModal(); });
    }

    // gallery/lightbox removed — using hero slider + simple modal

    function openImageModal(src, alt) {
        const modal = document.getElementById('modal');
        if (!modal) return;
        const img = modal.querySelector('img');
        img.src = src;
        img.alt = alt || '';
        modal.style.display = 'flex';
    }

    function closeImageModal() {
        const modal = document.getElementById('modal');
        if (!modal) return;
        const img = modal.querySelector('img');
        img.src = '';
        modal.style.display = 'none';
    }

    // Reveal on scroll (intersection observer)
    function initRevealOnScroll() {
        const revealSelector = '.reveal, .service, .hours, .review, .hero-inner, .carousel, .about-title, .section-title';
        const elements = Array.from(document.querySelectorAll(revealSelector));
        if (!elements.length) return;
        if (prefersReducedMotion) {
            elements.forEach(el => el.classList.add('in-view'));
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        elements.forEach(el => observer.observe(el));
    }

    // Smooth anchor scrolling
    function initSmoothAnchors() {
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (!href || href === '#') return;
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
                }
            });
        });
    }

    // Scroll to top button
    function initScrollToTop() {
        const btn = document.createElement('button');
        btn.className = 'scroll-top';
        btn.title = 'Torna su';
        btn.innerHTML = '↑';
        Object.assign(btn.style, {
            position: 'fixed', right: '18px', bottom: '18px', width: '44px', height: '44px', borderRadius: '10px', border: 'none', background: 'var(--accent)', color: '#fff', cursor: 'pointer', zIndex: 2500, display: 'none', boxShadow: '0 6px 18px rgba(0,0,0,0.12)'
        });
        document.body.appendChild(btn);
        btn.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }); });

        window.addEventListener('scroll', () => {
            if (window.scrollY > 420) { btn.style.display = 'block'; } else { btn.style.display = 'none'; }
        });
    }

    // Add loading="lazy" to images where sensible and a small fade-in class
    function enhanceImages() {
        document.querySelectorAll('img').forEach(img => {
            if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
            img.classList.add('reveal');
        });
    }

    // Hero slider for the gallery images — automatic, pausable on hover
    function initHeroSlider() {
        const slider = document.querySelector('.hero-slider');
        if (!slider) return;
        const slides = Array.from(slider.querySelectorAll('.slide'));
        if (!slides.length) return;

        let current = 0;
        const delay = 5000; // 5 seconds per user request
        let interval = null;

        // prepare slides states
        slider.style.position = slider.style.position || 'relative';
        slides.forEach((s, i) => {
            s.classList.toggle('active', i === 0);
            if (i === 0) {
                s.style.opacity = '1'; s.style.zIndex = 2;
            } else { s.style.opacity = '0'; s.style.zIndex = 1; }
        });

        function show(idx) {
            slides.forEach((s, i) => {
                const active = i === idx;
                s.classList.toggle('active', active);
                s.style.opacity = active ? '1' : '0';
                s.style.zIndex = active ? 2 : 1;
            });
            current = idx;
        }

        function next() { show((current + 1) % slides.length); }

        function start() { if (prefersReducedMotion) return; stop(); interval = setInterval(next, delay); }
        function stop() { if (interval) { clearInterval(interval); interval = null; } }

        slider.addEventListener('mouseenter', stop);
        slider.addEventListener('mouseleave', start);

        slides.forEach(s => {
            s.addEventListener('click', () => {
                const img = s.querySelector('img'); if (!img) return; openImageModal(img.src, img.alt || 'Immagine');
            });
        });

        start();
    }

    // Small parallax effect on hero (non-intrusive)
    function initHeroParallax() {
        const hero = document.querySelector('.hero');
        if (!hero) return;
        if (prefersReducedMotion) return;
        window.addEventListener('scroll', () => {
            const rect = hero.getBoundingClientRect();
            const offset = Math.max(0, -rect.top / 6);
            hero.style.transform = `translateY(${offset}px)`;
        }, { passive: true });
    }

})();
