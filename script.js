/**
 * AEON - Futuristic Luxury Brand Interaction Logic
 * Uses Canvas for abstract background & GSAP/ScrollTrigger for cinematic scroll effects
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // Register GSAP Plugins
    gsap.registerPlugin(ScrollTrigger);

    initCanvasBackground();
    initScrollAnimations();
});

/* =========================================================================
   1. Interactive WebGL/Canvas Background (Particles / Nodes)
   ========================================================================= */
function initCanvasBackground() {
    const canvas = document.getElementById('canvas-bg');
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let particles = [];
    const config = {
        particleCount: window.innerWidth < 768 ? 40 : 100,
        maxRadius: 2,
        connectionDistance: 150,
        color: 'rgba(255, 255, 255, 0.15)',
        accentColor: 'rgba(226, 192, 125, 0.4)'
    };

    let mouse = { x: null, y: null };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * config.maxRadius;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off edges
            if (this.x < 0 || this.x > width) this.vx = -this.vx;
            if (this.y < 0 || this.y > height) this.vy = -this.vy;
            
            // Mouse interaction - gentle repulsion
            if (mouse.x != null && mouse.y != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 100) {
                    this.x -= dx * 0.02;
                    this.y -= dy * 0.02;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = config.color;
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < config.particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            // Connect particles
            for (let j = i; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < config.connectionDistance) {
                    ctx.beginPath();
                    // Lines get brighter the closer they are
                    let opacity = 1 - (distance / config.connectionDistance);
                    
                    // Highlight connections near mouse
                    let isNearMouse = false;
                    if (mouse.x != null) {
                        let mDx = mouse.x - particles[i].x;
                        let mDy = mouse.y - particles[i].y;
                        if (Math.sqrt(mDx*mDx + mDy*mDy) < 150) isNearMouse = true;
                    }

                    ctx.strokeStyle = isNearMouse ? `rgba(226, 192, 125, ${opacity * 0.5})` : `rgba(255, 255, 255, ${opacity * 0.05})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', () => {
        resize();
        initParticles();
    });

    resize();
    initParticles();
    animate();
}

/* =========================================================================
   2. Cinematic GSAP Scroll Animations
   ========================================================================= */
function initScrollAnimations() {
    
    // --- Hero Intro Sequence ---
    const tlIntro = gsap.timeline();
    
    // Split text logic manually for simplicity (wrap letters in spans if needed, or animate lines)
    const titleLines = document.querySelectorAll('.title-line');
    
    // Initial state
    gsap.set(titleLines, { y: 100, opacity: 0 });
    
    tlIntro.to(titleLines, {
        y: 0,
        opacity: 1,
        duration: 1.5,
        stagger: 0.2,
        ease: "power4.out",
        delay: 0.5
    })
    .to('.hero-subtitle', { opacity: 1, duration: 1, ease: "power2.out" }, "-=0.5")
    .to('.scroll-indicator', { opacity: 1, y: -10, duration: 1 }, "-=0.5");


    // --- Storytelling Panels (Parallax & Fade) ---
    const storyPanels = document.querySelectorAll('.story-panel');
    
    storyPanels.forEach(panel => {
        const text = panel.querySelector('.story-text');
        const visual = panel.querySelector('.story-visual');
        const card = panel.querySelector('.glass-card');
        
        // Entering text
        gsap.fromTo(text, 
            { y: 50, opacity: 0 },
            {
                y: 0, opacity: 1, duration: 1, ease: "power3.out",
                scrollTrigger: {
                    trigger: panel,
                    start: "top 70%",
                }
            }
        );

        // Advanced Parallax on the glass card based on data-speed attribute
        const speed = parseFloat(card.getAttribute('data-speed')) || 1;
        gsap.to(card, {
            yPercent: -20 * speed,
            rotationX: 10 * speed,
            rotationY: -5 * speed,
            ease: "none",
            scrollTrigger: {
                trigger: panel,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });
    });


    // --- Horizontal Scroll Showcase ---
    const showcasePanel = document.querySelector('.showcase-panel');
    const hTrack = document.getElementById('h-track');

    // Get the amount to scroll horizontally
    function getScrollAmount() {
        let trackWidth = hTrack.scrollWidth;
        return -(trackWidth - window.innerWidth + 100); // 100px buffer
    }

    const tween = gsap.to(hTrack, {
        x: getScrollAmount,
        ease: "none"
    });

    ScrollTrigger.create({
        trigger: showcasePanel,
        start: "center center",
        end: () => `+=${getScrollAmount() * -1}`, // Scroll distance equals track length
        pin: true,
        animation: tween,
        scrub: 1,
        invalidateOnRefresh: true
    });

    // Animate cards inside horizontal track
    const hCards = document.querySelectorAll('.h-card:not(.spacer-card)');
    hCards.forEach((card, i) => {
        gsap.fromTo(card,
            { rotationY: 45, opacity: 0, z: -200 },
            {
                rotationY: 0,
                opacity: 1,
                z: 0,
                duration: 1,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: card,
                    containerAnimation: tween,
                    start: "left 80%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // --- Tech Panel Parallax Rings ---
    gsap.to('.ring-1', {
        scale: 1.5, rotation: 180,
        scrollTrigger: { trigger: '.tech-panel', start: "top bottom", end: "bottom top", scrub: true }
    });
    gsap.to('.ring-2', {
        scale: 1.2, rotation: -90,
        scrollTrigger: { trigger: '.tech-panel', start: "top bottom", end: "bottom top", scrub: true }
    });
    gsap.to('.ring-3', {
        scale: 0.8, rotation: 360,
        scrollTrigger: { trigger: '.tech-panel', start: "top bottom", end: "bottom top", scrub: true }
    });

    // --- Number Counters in Tech Panel ---
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = parseFloat(counter.getAttribute('data-target'));
        const isFloat = target % 1 !== 0;
        
        ScrollTrigger.create({
            trigger: '.tech-stats',
            start: "top 80%",
            once: true,
            onEnter: () => {
                let obj = { val: 0 };
                gsap.to(obj, {
                    val: target,
                    duration: 2.5,
                    ease: "power3.out",
                    onUpdate: () => {
                        counter.textContent = isFloat ? obj.val.toFixed(2) : Math.round(obj.val);
                    }
                });
            }
        });
    });

    // --- CTA Panel Fade In ---
    gsap.fromTo('.cta-content',
        { y: 50, opacity: 0, scale: 0.95 },
        {
            y: 0, opacity: 1, scale: 1, duration: 1.2, ease: "power3.out",
            scrollTrigger: {
                trigger: '.cta-panel',
                start: "top 70%"
            }
        }
    );
}
