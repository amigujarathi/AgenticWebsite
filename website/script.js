// Slide Navigation
const slides = document.querySelectorAll('.slide');
const counter = document.getElementById('slideCounter');
const dotsContainer = document.getElementById('slideDots');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
let current = 0;
const total = slides.length;
let isAnimating = false;

// Create dots
slides.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
});

// Initialize first slide
slides[0].classList.add('active');
updateUI();

function goTo(index) {
    if (index < 0 || index >= total || index === current || isAnimating) return;
    isAnimating = true;
    const dir = index > current ? 1 : -1;
    
    const prev = current;
    current = index;
    
    // Exit current
    slides[prev].classList.remove('active');
    if (dir > 0) {
        slides[prev].classList.add('exit-left');
    } else {
        slides[prev].classList.add('exit-right');
    }
    
    // Cleanup classes
    setTimeout(() => {
        slides[prev].classList.remove('exit-left');
        slides[prev].classList.remove('exit-right');
    }, 600);
    
    // Enter new
    slides[current].style.transform = dir > 0 ? 'translateX(40px)' : 'translateX(-40px)';
    
    requestAnimationFrame(() => {
        slides[current].classList.add('active');
        slides[current].style.transform = '';
        updateUI();
        animateSlide(current);
        
        // Prevent rapid clicking
        setTimeout(() => { isAnimating = false; }, 600);
    });
}

function updateUI() {
    counter.textContent = (current + 1) + ' / ' + total;
    document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
    prevBtn.style.opacity = current === 0 ? '0.3' : '1';
    nextBtn.style.opacity = current === total - 1 ? '0.3' : '1';
}

// Button clicks
prevBtn.addEventListener('click', () => goTo(current - 1));
nextBtn.addEventListener('click', () => goTo(current + 1));

// Keyboard navigation
document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
});

// Animations
function animateSlide(index) {
    const slide = slides[index];
    const inner = slide.querySelector('.slide-inner');
    
    // 1. Kill existing animations on this slide
    gsap.killTweensOf(inner.querySelectorAll('*'));
    
    // 2. Clear inline properties set by previous GSAP runs
    gsap.set(inner.querySelectorAll('*'), {clearProps: 'transform,opacity,scale,scaleX,x,y,rotation,rotationX,width'});
    
    // Reset specific elements to prepare for animation
    const lineFills = inner.querySelectorAll('.eco-line-fill');
    if (lineFills.length) gsap.set(lineFills, {width: 0});

    // Reset scroll position for demo timeline
    const scrollContainer = inner.querySelector('.demo-scroll-container');
    if (scrollContainer) scrollContainer.scrollTop = 0;
    
    // 3. Base entrances
    gsap.from(inner.querySelectorAll('.scene-tag, .kicker'), { x: -30, opacity: 0, duration: 0.6, ease: 'back.out(1.5)' });
    gsap.from(inner.querySelectorAll('h1, h2'), { y: 40, opacity: 0, duration: 0.8, delay: 0.1, ease: 'back.out(1.2)' });
    gsap.from(inner.querySelectorAll('.subtitle, .quote-block'), { y: 20, opacity: 0, duration: 0.7, delay: 0.2, ease: 'power2.out' });
    
    // 4. Staggered Speech Bubbles
    inner.querySelectorAll('.speech').forEach((sp, i) => {
        const isRight = sp.classList.contains('right');
        gsap.from(sp, { x: isRight ? 50 : -50, opacity: 0, duration: 0.7, delay: 0.3 + (i * 0.15), ease: 'back.out(1.5)' });
    });
    
    // 5. Staggered Cards / Grid Items
    inner.querySelectorAll('.pain, .compare-item, .fw-item, .fp, .fv, .uc, .ba-item').forEach((item, i) => {
        gsap.from(item, { y: 30, opacity: 0, scale: 0.95, duration: 0.5, delay: 0.4 + (i * 0.08), ease: 'back.out(1.5)' });
    });
    
    // 6. Characters
    inner.querySelectorAll('.showcase-char, .hero-char').forEach(char => {
        gsap.from(char, { y: 50, scale: 0.8, opacity: 0, duration: 1.2, delay: 0.2, ease: 'elastic.out(1, 0.75)' });
    });
    
    // 7. Floating Bubbles
    inner.querySelectorAll('.speech-bubble-float').forEach(bub => {
        gsap.from(bub, { scale: 0, opacity: 0, duration: 0.8, delay: 1, ease: 'elastic.out(1, 0.5)' });
    });
    
    // --- SPECIAL ANIMATIONS ---
    
    // Slide 3: Stats Bar
    const fills = inner.querySelectorAll('.sbar-fill');
    if (fills.length) {
        gsap.fromTo(fills, {scaleX: 0, opacity: 0}, {
            scaleX: 1,
            opacity: 1,
            duration: 1.2,
            delay: 0.6,
            stagger: 0.2,
            ease: 'power4.out',
            transformOrigin: 'left'
        });
    }
    
    // Slide 6: Custom AI Ecosystem
    const ecoNodes = inner.querySelectorAll('.eco-node');
    if (ecoNodes.length) {
        const tl = gsap.timeline({delay: 0.5});
        ecoNodes.forEach((node, i) => {
            // Animate node
            tl.fromTo(node, {scale: 0.5, opacity: 0, y: 30}, {scale: 1, opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.5)'});
            // Animate line to next node (except last)
            if (i < lineFills.length) {
                tl.to(lineFills[i], {width: '100%', duration: 0.4, ease: 'power2.inOut'});
            }
        });
    }
    
    // Slide 7: Main Blueprint Image
    const fwMainImg = inner.querySelector('.fw-main-img');
    if (fwMainImg) {
        gsap.from(fwMainImg, { scale: 0.9, rotationX: 15, opacity: 0, duration: 1, delay: 0.2, ease: 'power3.out' });
    }
    
    // Slide 8: Foundation Transformation
    const fvTransform = inner.querySelector('.fv-transform');
    if (fvTransform) {
        gsap.from(fvTransform, { scale: 0, rotation: -180, opacity: 0, duration: 1, delay: 1.2, ease: 'elastic.out(1, 0.5)' });
    }

    // Slide 10: Scrollable Demo Timeline
    const dfvNodes = inner.querySelectorAll('.df-v');
    if (dfvNodes.length) {
        gsap.from(dfvNodes, { x: 40, opacity: 0, duration: 0.6, stagger: 0.3, delay: 0.5, ease: 'power3.out' });
        
        // Auto-scroll the container slightly to hint at scrolling
        if (scrollContainer) {
            gsap.to(scrollContainer, {
                scrollTop: 200,
                duration: 2,
                delay: 2.5,
                ease: 'power2.inOut'
            });
        }
    }
    
    // Slide 11: Before/After chars
    const baArrow = inner.querySelector('.ba-arrow');
    const baHappy = inner.querySelector('.ba-char-card.happy');
    if (baArrow) gsap.from(baArrow, { scale: 0, opacity: 0, duration: 0.6, delay: 1.6, ease: 'back.out(2)' });
    if (baHappy) gsap.from(baHappy, { x: 40, opacity: 0, duration: 0.8, delay: 1.9, ease: 'power2.out' });
    
    // Slide 12: Finale Icons
    inner.querySelectorAll('.ft').forEach((ft, i) => {
        gsap.from(ft, { y: 40, opacity: 0, scale: 0.8, duration: 0.7, delay: 0.6 + (i * 0.3), ease: 'back.out(1.5)' });
    });
    inner.querySelectorAll('.ft-arrow').forEach((arr, i) => {
        gsap.from(arr, { scale: 0, opacity: 0, duration: 0.5, delay: 0.9 + (i * 0.3), ease: 'back.out(2)' });
    });
}

// Initial animation
setTimeout(() => animateSlide(0), 300);
