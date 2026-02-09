/* ==============================================
   VALENTINE'S DAY — CENNET'E ÖZEL
   Main JavaScript — Animations & Interactivity
   ============================================== */

document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initStarsCanvas();
    initScrollProgress();
    initHeroAnimations();
    initTimelineAnimations();
    initParticlesCanvas();
    initCounter();
    initTypewriter();
    initFinaleAnimations();
    initPetals();
    initMusicToggle();
    initParallax();
});

/* ==============================================
   LOADING SCREEN
   ============================================== */
function initLoader() {
    const loader = document.getElementById('loader');
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.classList.add('hidden');
        }, 1500);
    });
    // Fallback — max 4 seconds
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 4000);
}

/* ==============================================
   SCROLL PROGRESS
   ============================================== */
function initScrollProgress() {
    const bar = document.getElementById('scrollProgress');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        bar.style.width = progress + '%';
    });
}

/* ==============================================
   PARALLAX — Hero content fades on scroll
   ============================================== */
function initParallax() {
    const heroContent = document.querySelector('.hero-content');
    const scrollIndicator = document.getElementById('scrollIndicator');

    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (heroContent) {
            heroContent.style.transform = `translateY(${y * 0.35}px)`;
            heroContent.style.opacity = Math.max(0, 1 - y / 500);
        }
        if (scrollIndicator) {
            scrollIndicator.style.opacity = Math.max(0, 1 - y / 200);
        }
    });
}

/* ==============================================
   STARS CANVAS — Yıldızlı gece gökyüzü
   ============================================== */
function initStarsCanvas() {
    const canvas = document.getElementById('starsCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Stars
    const STAR_COUNT = 250;
    const stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 1.8 + 0.2,
            baseOpacity: 0.3 + Math.random() * 0.7,
            speed: 0.003 + Math.random() * 0.008,
            offset: Math.random() * Math.PI * 2,
            color: Math.random() > 0.85
                ? `hsl(${30 + Math.random() * 20}, 60%, 85%)`   // warm
                : `hsl(220, ${10 + Math.random()*20}%, ${85 + Math.random()*15}%)` // cool white
        });
    }

    // Shooting stars
    const shootingStars = [];

    function spawnShootingStar() {
        shootingStars.push({
            x: Math.random() * canvas.width * 0.8,
            y: Math.random() * canvas.height * 0.3,
            length: 70 + Math.random() * 80,
            speed: 7 + Math.random() * 7,
            angle: Math.PI / 5 + (Math.random() - 0.5) * 0.4,
            opacity: 1,
            trail: [],
            maxTrail: 25,
            active: true
        });
    }

    setInterval(() => {
        if (Math.random() > 0.4) spawnShootingStar();
    }, 4000);

    // Animate
    let time = 0;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        time += 0.016;

        // Draw stars
        stars.forEach(s => {
            const twinkle = Math.sin(time * s.speed * 60 + s.offset);
            const opacity = s.baseOpacity * (0.5 + 0.5 * twinkle);
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = s.color.replace(')', `, ${opacity})`).replace('hsl', 'hsla');
            ctx.fill();

            // Glow for bigger stars
            if (s.r > 1.2) {
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
                const gradient = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 3);
                gradient.addColorStop(0, `rgba(255, 240, 220, ${opacity * 0.15})`);
                gradient.addColorStop(1, 'rgba(255, 240, 220, 0)');
                ctx.fillStyle = gradient;
                ctx.fill();
            }
        });

        // Draw shooting stars
        shootingStars.forEach((ss, idx) => {
            if (!ss.active) return;

            const vx = Math.cos(ss.angle) * ss.speed;
            const vy = Math.sin(ss.angle) * ss.speed;

            ss.trail.unshift({ x: ss.x, y: ss.y });
            if (ss.trail.length > ss.maxTrail) ss.trail.pop();

            ss.x += vx;
            ss.y += vy;
            ss.opacity -= 0.012;

            // Draw trail
            for (let i = 0; i < ss.trail.length; i++) {
                const t = ss.trail[i];
                const alpha = ss.opacity * (1 - i / ss.trail.length) * 0.8;
                const size = (1 - i / ss.trail.length) * 2;
                ctx.beginPath();
                ctx.arc(t.x, t.y, size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 240, 220, ${Math.max(0, alpha)})`;
                ctx.fill();
            }

            // Head glow
            ctx.beginPath();
            const headGrad = ctx.createRadialGradient(ss.x, ss.y, 0, ss.x, ss.y, 6);
            headGrad.addColorStop(0, `rgba(255, 250, 240, ${ss.opacity * 0.9})`);
            headGrad.addColorStop(1, 'rgba(255, 250, 240, 0)');
            ctx.fillStyle = headGrad;
            ctx.arc(ss.x, ss.y, 6, 0, Math.PI * 2);
            ctx.fill();

            if (ss.opacity <= 0 || ss.x > canvas.width + 50 || ss.y > canvas.height + 50) {
                ss.active = false;
            }
        });

        // Cleanup inactive shooting stars
        for (let i = shootingStars.length - 1; i >= 0; i--) {
            if (!shootingStars[i].active) shootingStars.splice(i, 1);
        }

        requestAnimationFrame(animate);
    }
    animate();
}

/* ==============================================
   HERO ANIMATIONS — GSAP
   ============================================== */
function initHeroAnimations() {
    if (typeof gsap === 'undefined') return;

    const tl = gsap.timeline({ delay: 1.8 });

    tl.to('.hero-pretitle', {
        opacity: 1, y: 0, duration: 1.2, ease: 'power3.out'
    })
    .to('.hero-name', {
        opacity: 1, y: 0, duration: 1.4, ease: 'power3.out'
    }, '-=0.6')
    .to('.hero-line', {
        opacity: 1, width: 100, duration: 0.8, ease: 'power2.inOut'
    }, '-=0.5')
    .to('.hero-date', {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out'
    }, '-=0.4');
}

/* ==============================================
   TIMELINE ANIMATIONS — ScrollTrigger
   ============================================== */
function initTimelineAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    // Section title
    gsap.from('.timeline-section .section-title', {
        scrollTrigger: {
            trigger: '.timeline-section .section-header',
            start: 'top 80%',
            toggleActions: 'play none none none'
        },
        opacity: 0, y: 40, duration: 1, ease: 'power3.out'
    });

    gsap.from('.timeline-section .section-divider', {
        scrollTrigger: {
            trigger: '.timeline-section .section-header',
            start: 'top 80%',
            toggleActions: 'play none none none'
        },
        scaleX: 0, duration: 0.8, delay: 0.3, ease: 'power2.inOut'
    });

    // Timeline items
    document.querySelectorAll('.timeline-item').forEach((item, i) => {
        const direction = item.classList.contains('tl-left') ? -60 : 60;

        gsap.to(item, {
            scrollTrigger: {
                trigger: item,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            opacity: 1,
            y: 0,
            x: 0,
            duration: 0.8,
            delay: i * 0.15,
            ease: 'power3.out'
        });

        // Set initial X position
        gsap.set(item, { x: direction });
    });

    // Counter section
    gsap.from('.counter-title', {
        scrollTrigger: {
            trigger: '#counter',
            start: 'top 70%',
            toggleActions: 'play none none none'
        },
        opacity: 0, y: 40, duration: 1, ease: 'power3.out'
    });

    gsap.from('.counter-item', {
        scrollTrigger: {
            trigger: '.counter-grid',
            start: 'top 80%',
            toggleActions: 'play none none none'
        },
        opacity: 0, y: 30, duration: 0.6, stagger: 0.15, ease: 'power3.out'
    });

    gsap.from('.counter-subtitle', {
        scrollTrigger: {
            trigger: '.counter-subtitle',
            start: 'top 90%',
            toggleActions: 'play none none none'
        },
        opacity: 0, duration: 1, delay: 0.5, ease: 'power2.out'
    });
}

/* ==============================================
   PARTICLES CANVAS — Counter section background
   ============================================== */
function initParticlesCanvas() {
    const canvas = document.getElementById('particlesCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const PARTICLE_COUNT = 60;
    const particles = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2.5 + 0.5,
            speedX: (Math.random() - 0.5) * 0.4,
            speedY: -(Math.random() * 0.3 + 0.1),
            opacity: Math.random() * 0.5 + 0.1,
            color: Math.random() > 0.5
                ? [168, 64, 88]   // wine
                : [201, 169, 110] // gold
        });
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;

            if (p.y < -10) {
                p.y = canvas.height + 10;
                p.x = Math.random() * canvas.width;
            }
            if (p.x < -10) p.x = canvas.width + 10;
            if (p.x > canvas.width + 10) p.x = -10;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${p.opacity})`;
            ctx.fill();

            // Soft glow
            if (p.size > 1.5) {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
                const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
                grad.addColorStop(0, `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${p.opacity * 0.2})`);
                grad.addColorStop(1, `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, 0)`);
                ctx.fillStyle = grad;
                ctx.fill();
            }
        });

        requestAnimationFrame(animate);
    }
    animate();
}

/* ==============================================
   COUNTER — Days, Hours, Minutes, Seconds
   ============================================== */
function initCounter() {
    // Birlikte olunan tarih: 30 Nisan 2025
    const startDate = new Date(2025, 3, 30); // Month is 0-indexed: 3 = April

    function update() {
        const now = new Date();
        const diff = now - startDate;

        if (diff < 0) {
            // Tarih henüz gelmedi
            setCounterValues(0, 0, 0, 0);
            return;
        }

        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        setCounterValues(
            days,
            hours % 24,
            minutes % 60,
            seconds % 60
        );
    }

    function setCounterValues(d, h, m, s) {
        const dEl = document.getElementById('cDays');
        const hEl = document.getElementById('cHours');
        const mEl = document.getElementById('cMinutes');
        const sEl = document.getElementById('cSeconds');

        if (dEl) dEl.textContent = String(d).padStart(3, '0');
        if (hEl) hEl.textContent = String(h).padStart(2, '0');
        if (mEl) mEl.textContent = String(m).padStart(2, '0');
        if (sEl) sEl.textContent = String(s).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
}

/* ==============================================
   TYPEWRITER — Love Letter
   ============================================== */
function initTypewriter() {
    if (typeof ScrollTrigger === 'undefined') return;

    const letterBody = document.getElementById('letterBody');
    if (!letterBody) return;

    const lines = letterBody.querySelectorAll('.letter-line');
    const signature = document.querySelector('.letter-signature');
    let started = false;

    // Store original text & clear
    const lineTexts = [];
    lines.forEach(line => {
        lineTexts.push(line.innerHTML);
        line.textContent = '';
    });

    // Create cursor
    const cursor = document.createElement('span');
    cursor.classList.add('typing-cursor');

    ScrollTrigger.create({
        trigger: '#letter',
        start: 'top 55%',
        once: true,
        onEnter: () => {
            if (!started) {
                started = true;
                typeAllLines(lines, lineTexts, cursor, signature);
            }
        }
    });
}

async function typeAllLines(lines, texts, cursor, signature) {
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const text = texts[i];

        // Empty / space lines
        if (text.trim() === '' || text === '&nbsp;') {
            line.innerHTML = '&nbsp;';
            line.classList.add('visible');
            await sleep(250);
            continue;
        }

        line.classList.add('visible');
        line.textContent = '';
        line.appendChild(cursor);

        for (let c = 0; c < text.length; c++) {
            line.insertBefore(document.createTextNode(text[c]), cursor);
            await sleep(25 + Math.random() * 35);
        }

        await sleep(300);
    }

    // Remove cursor, show signature
    cursor.remove();
    if (signature) {
        signature.classList.add('visible');
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/* ==============================================
   FINALE ANIMATIONS
   ============================================== */
function initFinaleAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    let confettiFired = false;

    ScrollTrigger.create({
        trigger: '#finale',
        start: 'top 60%',
        once: true,
        onEnter: () => {
            // Animate elements in
            const tl = gsap.timeline();

            tl.to('.finale-title', {
                opacity: 1, y: 0, duration: 1, ease: 'power3.out'
            })
            .to('.finale-name', {
                opacity: 1, y: 0, duration: 1.2, ease: 'power3.out'
            }, '-=0.5')
            .to('.finale-divider', {
                opacity: 1, scaleX: 1, duration: 0.6, ease: 'power2.inOut'
            }, '-=0.4')
            .to('.finale-message', {
                opacity: 1, y: 0, duration: 1, ease: 'power3.out'
            }, '-=0.3')
            .add(() => {
                document.querySelector('.finale-emoji')?.classList.add('visible');
            }, '-=0.2')
            .add(() => {
                if (!confettiFired) {
                    confettiFired = true;
                    fireConfetti();
                }
            }, '-=0.5');
        }
    });

    // Initial states
    gsap.set('.finale-divider', { scaleX: 0 });
}

function fireConfetti() {
    if (typeof confetti === 'undefined') return;

    const duration = 4000;
    const end = Date.now() + duration;

    const colors = ['#7B2D3B', '#A84058', '#D44060', '#C9A96E', '#F0E2D3'];

    (function frame() {
        confetti({
            particleCount: 3,
            angle: 60,
            spread: 60,
            origin: { x: 0, y: 0.7 },
            colors: colors,
            gravity: 0.8,
            scalar: 1.2
        });
        confetti({
            particleCount: 3,
            angle: 120,
            spread: 60,
            origin: { x: 1, y: 0.7 },
            colors: colors,
            gravity: 0.8,
            scalar: 1.2
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    })();

    // Big burst
    setTimeout(() => {
        confetti({
            particleCount: 100,
            spread: 100,
            origin: { x: 0.5, y: 0.5 },
            colors: colors,
            gravity: 0.6,
            scalar: 1.5,
            ticks: 300
        });
    }, 500);
}

/* ==============================================
   ROSE PETALS — Falling petals in finale
   ============================================== */
function initPetals() {
    const container = document.getElementById('petalsContainer');
    if (!container) return;

    const PETAL_COUNT = 25;

    for (let i = 0; i < PETAL_COUNT; i++) {
        const petal = document.createElement('div');
        petal.classList.add('petal');

        const left = Math.random() * 100;
        const duration = 6 + Math.random() * 10;
        const delay = Math.random() * 8;
        const sway = (Math.random() - 0.5) * 100;
        const size = 0.6 + Math.random() * 0.8;

        petal.style.cssText = `
            left: ${left}%;
            --duration: ${duration}s;
            --delay: ${delay}s;
            --sway: ${sway}px;
            transform: scale(${size});
        `;

        container.appendChild(petal);
    }
}

/* ==============================================
   MUSIC TOGGLE
   ============================================== */
function initMusicToggle() {
    const btn = document.getElementById('musicToggle');
    const icon = document.getElementById('musicIcon');
    if (!btn) return;

    let playing = false;

    btn.addEventListener('click', () => {
        if (typeof ytPlayer === 'undefined' || !ytPlayer || !ytPlayer.playVideo) {
            console.log('YouTube player henüz yüklenmedi, biraz bekleyin...');
            return;
        }

        if (playing) {
            ytPlayer.pauseVideo();
            btn.classList.remove('playing');
            icon.textContent = '♪';
            playing = false;
        } else {
            ytPlayer.playVideo();
            btn.classList.add('playing');
            icon.textContent = '♫';
            playing = true;
        }
    });
}
