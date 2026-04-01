/* =============================================
   SONY WH-1000XM6 — SCROLL-LINKED ENGINE
   Canvas Image Sequence + Scroll Storytelling
   ============================================= */

(function () {
    'use strict';

    // === CONFIGURATION ===
    const TOTAL_FRAMES = 192;
    const IMAGE_PATH = './headphones/ezgif-frame-';
    const IMAGE_EXT = '.jpg';

    // Scroll breakpoints (as fraction of total scroll 0→1)
    const SECTIONS = {
        hero:       { start: 0.00, end: 0.14, fadeIn: 0.00, fadeOut: 0.10 },
        engineering:{ start: 0.14, end: 0.38, fadeIn: 0.16, fadeOut: 0.34 },
        nc:         { start: 0.38, end: 0.62, fadeIn: 0.40, fadeOut: 0.58 },
        sound:      { start: 0.62, end: 0.83, fadeIn: 0.64, fadeOut: 0.79 },
        cta:        { start: 0.83, end: 1.00, fadeIn: 0.85, fadeOut: 1.00 },
    };

    // === DOM ELEMENTS ===
    const canvas = document.getElementById('product-canvas');
    const ctx = canvas.getContext('2d');
    const scrollContainer = document.getElementById('scroll-container');
    const navbar = document.getElementById('navbar');
    const loadingScreen = document.getElementById('loading-screen');
    const loadingBar = document.getElementById('loading-bar');
    const loadingPercent = document.getElementById('loading-percent');
    const heroSection = document.querySelector('.hero-section');
    const engineeringSection = document.querySelector('.engineering-section');
    const ncSection = document.querySelector('.nc-section');
    const soundSection = document.querySelector('.sound-section');
    const ctaSection = document.querySelector('.cta-section');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    const sectionElements = {
        hero: heroSection,
        engineering: engineeringSection,
        nc: ncSection,
        sound: soundSection,
        cta: ctaSection,
    };

    // === STATE ===
    const images = [];
    let loadedCount = 0;
    let currentFrame = 0;
    let animationFrameId = null;
    let isLoaded = false;

    // === UTILITY: Pad frame number ===
    function padFrame(num) {
        return String(num).padStart(3, '0');
    }

    // === PRELOAD ALL IMAGES ===
    function preloadImages() {
        return new Promise((resolve) => {
            for (let i = 1; i <= TOTAL_FRAMES; i++) {
                const img = new Image();
                img.src = `${IMAGE_PATH}${padFrame(i)}${IMAGE_EXT}`;
                img.onload = () => {
                    loadedCount++;
                    const progress = Math.round((loadedCount / TOTAL_FRAMES) * 100);
                    loadingBar.style.width = `${progress}%`;
                    loadingPercent.textContent = `${progress}%`;
                    if (loadedCount === TOTAL_FRAMES) {
                        resolve();
                    }
                };
                img.onerror = () => {
                    loadedCount++;
                    if (loadedCount === TOTAL_FRAMES) {
                        resolve();
                    }
                };
                images[i - 1] = img;
            }
        });
    }

    // === CANVAS RESIZE ===
    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        canvas.style.width = window.innerWidth + 'px';
        canvas.style.height = window.innerHeight + 'px';
        ctx.scale(dpr, dpr);
        drawFrame(currentFrame);
    }

    // === DRAW A FRAME ON CANVAS ===
    function drawFrame(index) {
        const img = images[index];
        if (!img || !img.complete || img.naturalWidth === 0) return;

        const cw = canvas.width / (window.devicePixelRatio || 1);
        const ch = canvas.height / (window.devicePixelRatio || 1);

        // Clear
        ctx.clearRect(0, 0, cw, ch);

        // Fill background to match
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, cw, ch);

        // Calculate cover-fit dimensions
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const canvasAspect = cw / ch;
        
        let drawW, drawH, drawX, drawY;
        
        if (canvasAspect > imgAspect) {
            // Canvas is wider — fit to width
            drawW = cw;
            drawH = cw / imgAspect;
            drawX = 0;
            drawY = (ch - drawH) / 2;
        } else {
            // Canvas is taller — fit to height
            drawH = ch;
            drawW = ch * imgAspect;
            drawX = (cw - drawW) / 2;
            drawY = 0;
        }

        ctx.drawImage(img, drawX, drawY, drawW, drawH);
    }

    // === GET SCROLL PROGRESS ===
    function getScrollProgress() {
        const scrollTop = window.scrollY || window.pageYOffset;
        const scrollHeight = scrollContainer.offsetHeight - window.innerHeight;
        return Math.max(0, Math.min(1, scrollTop / scrollHeight));
    }

    // === MAP SCROLL TO FRAME ===
    function scrollToFrame(progress) {
        // Map 0→1 progress to frame indices 0→191
        // The image sequence goes: assembled (1) → disassembled (~100) → reassembled (~192)
        return Math.min(TOTAL_FRAMES - 1, Math.floor(progress * (TOTAL_FRAMES - 1)));
    }

    // === EASED OPACITY FOR SECTIONS ===
    function getSectionOpacity(progress, section) {
        const { fadeIn, fadeOut, start, end } = section;
        const midStart = fadeIn;
        const midEnd = fadeOut;

        if (progress < start || progress > end) return 0;
        
        // Fade in
        if (progress < midStart) {
            const t = (progress - start) / (midStart - start);
            return Math.max(0, Math.min(1, easeOutQuart(t)));
        }
        
        // Fully visible
        if (progress >= midStart && progress <= midEnd) return 1;
        
        // Fade out
        if (progress > midEnd) {
            const t = (progress - midEnd) / (end - midEnd);
            return Math.max(0, Math.min(1, 1 - easeOutQuart(t)));
        }
        
        return 0;
    }

    function easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
    }

    // === UPDATE SECTIONS VISIBILITY ===
    function updateSections(progress) {
        for (const [key, section] of Object.entries(SECTIONS)) {
            const el = sectionElements[key];
            if (!el) continue;

            const opacity = getSectionOpacity(progress, section);
            
            if (opacity > 0.01) {
                el.classList.add('visible');
                el.style.opacity = opacity;
            } else {
                el.classList.remove('visible');
                el.style.opacity = 0;
            }
        }
    }

    // === UPDATE NAVBAR ===
    function updateNavbar(progress) {
        if (progress > 0.02) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active nav link
        const navLinks = document.querySelectorAll('.nav-link');
        let activeSection = 'hero';
        
        for (const [key, section] of Object.entries(SECTIONS)) {
            if (progress >= section.start && progress <= section.end) {
                activeSection = key;
            }
        }

        navLinks.forEach(link => {
            const sectionId = link.getAttribute('data-section');
            if (sectionId === activeSection || 
                (sectionId === 'hero' && activeSection === 'hero') ||
                (sectionId === 'engineering' && activeSection === 'engineering') ||
                (sectionId === 'noise-cancelling' && activeSection === 'nc') ||
                (sectionId === 'sound' && activeSection === 'sound') ||
                (sectionId === 'cta' && activeSection === 'cta')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    // === MAIN SCROLL HANDLER ===
    function onScroll() {
        if (!isLoaded) return;

        const progress = getScrollProgress();
        const targetFrame = scrollToFrame(progress);

        if (targetFrame !== currentFrame) {
            currentFrame = targetFrame;
            drawFrame(currentFrame);
        }

        updateSections(progress);
        updateNavbar(progress);
    }

    // === SMOOTH SCROLL LINK HANDLING ===
    function setupNavLinks() {
        // Map section IDs to scroll progress
        const sectionTargets = {
            'hero': 0,
            'engineering': 0.17,
            'noise-cancelling': 0.42,
            'sound': 0.65,
            'cta': 0.87,
        };

        document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                const sectionId = href.replace('#', '');
                const targetProgress = sectionTargets[sectionId];
                
                if (targetProgress !== undefined) {
                    const scrollHeight = scrollContainer.offsetHeight - window.innerHeight;
                    const targetScroll = targetProgress * scrollHeight;
                    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
                }

                // Close mobile menu
                if (mobileMenu.classList.contains('active')) {
                    mobileMenu.classList.remove('active');
                    mobileMenuBtn.classList.remove('active');
                }
            });
        });

        // CTA button scrolls to CTA section
        document.querySelectorAll('.nav-cta, .mobile-nav-cta').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const scrollHeight = scrollContainer.offsetHeight - window.innerHeight;
                const targetScroll = 0.87 * scrollHeight;
                window.scrollTo({ top: targetScroll, behavior: 'smooth' });

                if (mobileMenu.classList.contains('active')) {
                    mobileMenu.classList.remove('active');
                    mobileMenuBtn.classList.remove('active');
                }
            });
        });
    }

    // === MOBILE MENU TOGGLE ===
    function setupMobileMenu() {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            mobileMenu.classList.toggle('active');
        });
    }

    // === RAF-BASED SCROLL LISTENER ===
    function startScrollListener() {
        let ticking = false;

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    onScroll();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    // === INITIALIZATION ===
    async function init() {
        // Set canvas size
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Preload images
        await preloadImages();

        isLoaded = true;

        // Draw first frame
        drawFrame(0);

        // Fade out loading screen
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
        }, 400);

        // Set initial state
        onScroll();

        // Start listening
        startScrollListener();

        // Setup navigation
        setupNavLinks();
        setupMobileMenu();
    }

    // Start
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
