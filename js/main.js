/* ============================================
   GardEnfants — Main JavaScript
   ============================================ */

// --- Starry Sky Canvas ---
(function initStarrySky() {
    const canvas = document.getElementById('starCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height, stars;
    const STAR_COUNT_BASE = 250;

    function resize() {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
    }

    function createStars() {
        const count = Math.floor(STAR_COUNT_BASE * (width / 1400));
        stars = Array.from({ length: Math.max(count, 120) }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.8 + 0.3,
            alpha: Math.random() * 0.7 + 0.3,
            speed: Math.random() * 0.008 + 0.003,
            phase: Math.random() * Math.PI * 2,
            // Some stars are gold-tinted
            gold: Math.random() < 0.15
        }));
    }

    function draw(time) {
        ctx.clearRect(0, 0, width, height);

        for (const star of stars) {
            const twinkle = Math.sin(time * star.speed + star.phase) * 0.3 + 0.7;
            const alpha = star.alpha * twinkle;

            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);

            if (star.gold) {
                ctx.fillStyle = `rgba(240, 197, 94, ${alpha})`;
            } else {
                ctx.fillStyle = `rgba(220, 230, 255, ${alpha})`;
            }
            ctx.fill();

            // Glow on bigger stars
            if (star.radius > 1.2) {
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.radius * 2.5, 0, Math.PI * 2);
                const glow = star.gold
                    ? `rgba(240, 197, 94, ${alpha * 0.12})`
                    : `rgba(200, 210, 255, ${alpha * 0.08})`;
                ctx.fillStyle = glow;
                ctx.fill();
            }
        }

        requestAnimationFrame(draw);
    }

    resize();
    createStars();
    requestAnimationFrame(draw);

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            resize();
            createStars();
        }, 200);
    });
})();


// --- Mouse parallax on stars ---
(function initParallax() {
    const canvas = document.getElementById('starCanvas');
    const hero = document.querySelector('.hero');
    if (!canvas || !hero) return;

    let mouseX = 0, mouseY = 0;
    let currentX = 0, currentY = 0;

    hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
        mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 20;
    });

    function animate() {
        currentX += (mouseX - currentX) * 0.05;
        currentY += (mouseY - currentY) * 0.05;
        canvas.style.transform = `translate(${currentX}px, ${currentY}px)`;
        requestAnimationFrame(animate);
    }
    animate();
})();


// --- Typing effect ---
(function initTyping() {
    const el = document.getElementById('typingText');
    if (!el) return;

    const phrases = [
        'du temps serein pour vous',
        'une garde en toute confiance',
        'des souvenirs inoubliables'
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function type() {
        const current = phrases[phraseIndex];

        if (!deleting) {
            el.textContent = current.substring(0, charIndex + 1);
            charIndex++;

            if (charIndex === current.length) {
                deleting = true;
                setTimeout(type, 2000);
                return;
            }
            setTimeout(type, 60);
        } else {
            el.textContent = current.substring(0, charIndex - 1);
            charIndex--;

            if (charIndex === 0) {
                deleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                setTimeout(type, 400);
                return;
            }
            setTimeout(type, 30);
        }
    }

    setTimeout(type, 800);
})();


// --- Navbar scroll effect ---
(function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    function onScroll() {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();


// --- Mobile menu ---
(function initMobileMenu() {
    const toggle = document.getElementById('navToggle');
    const menu = document.getElementById('navMenu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        menu.classList.toggle('active');
    });

    // Close on link click
    menu.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            menu.classList.remove('active');
        });
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !toggle.contains(e.target)) {
            toggle.classList.remove('active');
            menu.classList.remove('active');
        }
    });
})();


// --- Smooth scroll with offset ---
(function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (!target) return;
            e.preventDefault();

            const navHeight = document.getElementById('navbar')?.offsetHeight || 80;
            const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

            window.scrollTo({ top, behavior: 'smooth' });
        });
    });
})();


// --- Scroll-triggered animations ---
(function initAnimations() {
    const elements = document.querySelectorAll('[data-animate]');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach(el => observer.observe(el));
})();


// --- 3D Tilt on service cards ---
(function initCardTilt() {
    const cards = document.querySelectorAll('.service-card');
    if (!cards.length) return;

    const MAX_TILT = 8; // degrees

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateY = ((x - centerX) / centerX) * MAX_TILT;
            const rotateX = ((centerY - y) / centerY) * MAX_TILT;

            card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
            setTimeout(() => { card.style.transition = ''; }, 500);
        });

        card.addEventListener('mouseenter', () => {
            card.style.transition = 'none';
        });
    });
})();


// --- Testimonials Carousel ---
(function initCarousel() {
    const track = document.getElementById('carouselTrack');
    const dots = document.querySelectorAll('.carousel-dot');
    if (!track || !dots.length) return;

    let current = 0;
    const total = dots.length;
    let autoplayTimer;
    let touchStartX = 0;

    function goTo(index) {
        current = (index + total) % total;
        track.style.transform = `translateX(-${current * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    function startAutoplay() {
        autoplayTimer = setInterval(() => goTo(current + 1), 5000);
    }

    function resetAutoplay() {
        clearInterval(autoplayTimer);
        startAutoplay();
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            goTo(parseInt(dot.dataset.index));
            resetAutoplay();
        });
    });

    // Swipe support
    track.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
            goTo(diff > 0 ? current + 1 : current - 1);
            resetAutoplay();
        }
    }, { passive: true });

    startAutoplay();
})();


// --- Contact form ---
(function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const btn = form.querySelector('button[type="submit"]');
        const btnText = btn.querySelector('.btn-text');
        const btnLoader = btn.querySelector('.btn-loader');
        const success = document.getElementById('formSuccess');

        // Loading state
        btnText.textContent = 'Envoi en cours...';
        btnLoader.hidden = false;
        btn.disabled = true;

        // Simulate submission (replace with real endpoint)
        setTimeout(() => {
            btn.hidden = true;
            success.hidden = false;
            form.reset();
        }, 1500);
    });
})();
