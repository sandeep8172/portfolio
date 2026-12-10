document.documentElement.classList.add('js');

const header = document.getElementById('header');
const nav = document.getElementById('nav');
const menuToggle = document.getElementById('menu-toggle');
const navLinks = nav.querySelectorAll('a[href^="#"]');

// ========== Header background on scroll ==========
const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ========== Mobile menu ==========
const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('no-scroll', open);
};

menuToggle.addEventListener('click', () => {
    setMenu(!nav.classList.contains('is-open'));
});

nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
});

window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && nav.classList.contains('is-open')) setMenu(false);
});

// ========== Active nav link ==========
const sectionIds = Array.from(navLinks).map((a) => a.getAttribute('href').slice(1));
const trackedSections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                navLinks.forEach((link) => {
                    link.classList.toggle(
                        'is-active',
                        link.getAttribute('href') === `#${entry.target.id}`
                    );
                });
            });
        },
        { rootMargin: '-45% 0px -50% 0px' }
    );
    trackedSections.forEach((section) => sectionObserver.observe(section));

    // ========== Reveal on scroll ==========
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    document.querySelectorAll('.reveal').forEach((el, i) => {
        // Small stagger for siblings in the same row
        el.style.transitionDelay = `${(i % 4) * 60}ms`;
        revealObserver.observe(el);
    });
} else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
}

// ========== Footer year ==========
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ========== Lightbox gallery ==========
const galleryImages = {
    ecom: [
        './assets/projects/ecom-1.png',
        './assets/projects/ecom-2.png',
        './assets/projects/ecom-3.png',
        './assets/projects/ecom-4.png',
        './assets/projects/ecom-5.png',
        './assets/projects/ecom-6.png',
    ],
};

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCounter = document.getElementById('lightbox-counter');
let currentGallery = '';
let currentIndex = 0;
let lastFocused = null;

const renderLightbox = () => {
    const images = galleryImages[currentGallery];
    lightboxImg.src = images[currentIndex];
    lightboxImg.alt = `Project screenshot ${currentIndex + 1} of ${images.length}`;
    lightboxCounter.textContent = `${currentIndex + 1} / ${images.length}`;
};

const openLightbox = (gallery, index) => {
    if (!galleryImages[gallery]) return;
    currentGallery = gallery;
    currentIndex = index;
    lastFocused = document.activeElement;
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    lightbox.querySelector('.lightbox__close').focus();
};

const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocused) lastFocused.focus();
};

const stepLightbox = (direction) => {
    const images = galleryImages[currentGallery];
    currentIndex = (currentIndex + direction + images.length) % images.length;
    renderLightbox();
};

document.querySelectorAll('[data-gallery]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
        openLightbox(trigger.dataset.gallery, Number(trigger.dataset.index));
    });
});

lightbox.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'close' || e.target === lightbox) closeLightbox();
    else if (action === 'prev') stepLightbox(-1);
    else if (action === 'next') stepLightbox(1);
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false);
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'ArrowRight') stepLightbox(1);
});
