// ========================================
// INTERACTIVE CURSOR ELEMENTS
// ========================================

const interactiveArea = document.querySelector(".interactive-area");
const shapes = document.querySelectorAll(".cursor-shape");

if (interactiveArea) {

    interactiveArea.addEventListener("mousemove", (event) => {

        const area = interactiveArea.getBoundingClientRect();

        const mouseX = event.clientX - area.left;
        const mouseY = event.clientY - area.top;

        const centerX = area.width / 2;
        const centerY = area.height / 2;

        const offsetX = mouseX - centerX;
        const offsetY = mouseY - centerY;

        shapes.forEach((shape, index) => {

            const movementAmount = (index + 1) * 0.04;

            shape.style.transform =
                `translate(
                    ${offsetX * movementAmount}px,
                    ${offsetY * movementAmount}px
                )`;

        });

    });


    interactiveArea.addEventListener("mouseleave", () => {

        shapes.forEach((shape) => {
            shape.style.transform = "translate(0, 0)";
        });

    });

}


/* ========================================
   HOMEPAGE TEXT SIZING
======================================== */

function fitHomepageText() {
    const title = document.querySelector(".hero h1");
    const subtitle = document.querySelector(".hero h2");

    if (!title || !subtitle) return;

    // Reset subtitle to its original CSS font size
    subtitle.style.fontSize = "";

    // Get the actual width of the title's text
    const titleRange = document.createRange();
    titleRange.selectNodeContents(title);

    const titleWidth = titleRange.getBoundingClientRect().width;

    // Get the actual width of the subtitle's text
    const subtitleRange = document.createRange();
    subtitleRange.selectNodeContents(subtitle);

    const subtitleWidth =
        subtitleRange.getBoundingClientRect().width;

    // Calculate the subtitle font size needed
    const originalSize =
        parseFloat(getComputedStyle(subtitle).fontSize);

    if (subtitleWidth > 0) {
        const newSize =
            originalSize * (titleWidth / subtitleWidth);

        subtitle.style.fontSize = `${newSize}px`;
    }
}

// Run after Adobe Fonts loads
document.fonts.ready.then(fitHomepageText);

// Recalculate when the browser resizes
window.addEventListener("resize", fitHomepageText);


// ========================================
// PROJECT CAROUSELS
// ========================================

// Three copies of the sequence let the next/previous image slide in normally.
// After crossing a boundary, reset to the identical middle copy without animation.
function setupCircularCarousel(carousel, detail = false) {
    const track = carousel.querySelector(detail ? '.detail-carousel-track' : '.carousel-track');
    const viewport = carousel.querySelector(detail ? '.detail-carousel-window' : '.carousel-window');
    const originals = Array.from(track.querySelectorAll(detail ? '.detail-slide' : '.preview-card'));
    const previous = carousel.querySelector(detail ? '[data-detail-prev]' : '[data-prev]');
    const next = carousel.querySelector(detail ? '[data-detail-next]' : '[data-next]');
    const count = originals.length;
    if (!count) { previous.disabled = next.disabled = true; return; }

    const clone = node => {
        const copy = node.cloneNode(true);
        copy.removeAttribute('id');
        copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        return copy;
    };
    if (count > 1) {
        track.prepend(...originals.map(clone));
        track.append(...originals.map(clone));
    }
    const items = Array.from(track.children);
    let index = count > 1 ? count : 0;
    let moving = false, timer = 0;
    const queue = [];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const duration = detail ? 380 : 420;
    const position = i => items[i].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
    const visibleCount = () => Number(getComputedStyle(carousel).getPropertyValue('--visible').trim()) || 5;
    const canMove = () => count > 1;

    function render(instant = false) {
        const offset = position(index);
        if (instant) {
            track.style.transition = 'none';
            items.forEach(item => item.style.transition = 'none');
        }
        track.style.transform = 'translateX(' + (-offset) + 'px)';
        items.forEach((item, i) => {
            const slot = i - index;
            const visible = detail
                ? position(i) + item.getBoundingClientRect().width > offset + 1 &&
                  position(i) < offset + viewport.clientWidth - 1
                : slot >= 0 && slot < visibleCount();
            if (!detail) {
                item.style.opacity = visible ? (slot < 2 ? 1 : Math.max(.4, 1 - (slot - 1) * .2)) : 1;
            }
            item.tabIndex = visible && (detail || item.matches('a')) ? 0 : -1;
            if (visible) item.removeAttribute('aria-hidden');
            else item.setAttribute('aria-hidden', 'true');
        });
        if (instant) {
            void track.offsetWidth;
            track.style.transition = '';
            items.forEach(item => item.style.transition = '');
        }
        previous.disabled = next.disabled = !canMove();
    }

    function finish() {
        if (!moving) return;
        clearTimeout(timer);
        moving = false;
        const normalized = count + ((index % count) + count) % count;
        if (index !== normalized) {
            const focused = document.activeElement === items[index];
            index = normalized;
            render(true);
            if (focused) items[index].focus({preventScroll:true});
        } else render(true);
        if (queue.length) step(queue.shift());
    }

    function step(direction) {
        if (!canMove()) return;
        if (moving) { queue.push(direction); return; }
        index += direction;
        moving = true;
        render(reduced.matches);
        if (reduced.matches) finish();
        else timer = setTimeout(finish, duration + 60);
    }
    track.addEventListener('transitionend', event => {
        if (event.target === track && event.propertyName === 'transform') finish();
    });
    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    carousel.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); previous.click(); }
        if (event.key === 'ArrowRight') { event.preventDefault(); next.click(); }
    });
    if (detail) {
        // Synchronize natural image proportions across all copies.
        items.forEach((item, i) => {
            const image = item.querySelector('img');
            if (!image) return;
            const setRatio = () => {
                if (!image.naturalWidth || !image.naturalHeight) return;
                const ratio = image.naturalWidth + ' / ' + image.naturalHeight;
                items.forEach((copy, j) => {
                    if (j % count === i % count) copy.style.setProperty('--image-ratio', ratio);
                });
                if (!moving) render(true);
            };
            if (image.complete) setRatio();
            else image.addEventListener('load', setRatio, {once:true});
        });
    }
    window.addEventListener('resize', () => {
        if (moving) { queue.length = 0; finish(); }
        else render(true);
    });
    render(true);
}

document.querySelectorAll('[data-carousel]').forEach(carousel => setupCircularCarousel(carousel));

// ========================================
// IMAGE LIGHTBOX FOR PROJECT DETAIL PAGES
// ========================================

const lightbox = document.querySelector('.image-lightbox');
if (lightbox) {
    const expandedImage = lightbox.querySelector('.lightbox-image');
    const closeButton = lightbox.querySelector('.lightbox-close');
    let opener = null;

    document.addEventListener('click', event => {
        const button = event.target.closest('[data-lightbox-src]');
        if (!button) return;
        opener = button;
        expandedImage.src = button.dataset.lightboxSrc;
        expandedImage.alt = button.dataset.lightboxAlt || 'Expanded project image';
        lightbox.showModal();
        closeButton.focus();
    });
    closeButton.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('close', () => {
        expandedImage.removeAttribute('src');
        if (opener) opener.focus();
    });
}


// ========================================
// INDIVIDUAL PROJECT — FINAL / PROCESS CAROUSELS
// ========================================

document.querySelectorAll('[data-detail-carousel]').forEach(carousel => {
    // The design project's three final compositions stay in their original finite gallery.
    if (!carousel.closest('[aria-labelledby="final-products-heading"]') || carousel.closest('.process-gallery')) {
        setupCircularCarousel(carousel, true);
        return;
    }
    const track = carousel.querySelector('.detail-carousel-track');
    const viewport = carousel.querySelector('.detail-carousel-window');
    const slides = Array.from(track.querySelectorAll('.detail-slide'));
    const previous = carousel.querySelector('[data-detail-prev]');
    const next = carousel.querySelector('[data-detail-next]');
    let index = 0;
    const maxOffset = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const offsetAt = i => slides[i].offsetLeft - slides[0].offsetLeft;
    function update() {
        if (!slides.length) return;
        if (maxOffset() <= 1) index = 0;
        const offset = Math.min(offsetAt(index), maxOffset());
        track.style.transform = 'translateX(' + (-offset) + 'px)';
        previous.disabled = index === 0;
        next.disabled = offset >= maxOffset() - 1 || index === slides.length - 1;
    }
    slides.forEach(slide => {
        const image = slide.querySelector('img');
        const setRatio = () => {
            if (image.naturalWidth && image.naturalHeight) {
                slide.style.setProperty('--image-ratio', image.naturalWidth + ' / ' + image.naturalHeight);
                update();
            }
        };
        if (image.complete) setRatio();
        else image.addEventListener('load', setRatio, {once:true});
    });
    previous.addEventListener('click', () => { index = Math.max(0, index - 1); update(); });
    next.addEventListener('click', () => { index = Math.min(slides.length - 1, index + 1); update(); });
    carousel.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); previous.click(); }
        if (event.key === 'ArrowRight') { event.preventDefault(); next.click(); }
    });
    window.addEventListener('resize', update);
    update();
});

// ========================================
// INTERACTIVE AURORA BACKGROUND
// ========================================
(() => {
    const canvas = document.querySelector('.aurora-background');
    const toggle = document.querySelector('.motion-toggle');
    if (!canvas || !toggle) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) { toggle.hidden = true; return; }
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const key = 'portfolio-aurora-motion';
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(key)); } catch (_) {}
    let active = typeof saved?.active === 'boolean' ? saved.active : !preference.matches;
    let phase = Number.isFinite(saved?.phase) ? saved.phase : 0;
    let x = Number.isFinite(saved?.x) ? saved.x : .5;
    let y = Number.isFinite(saved?.y) ? saved.y : .5;
    let targetX = x, targetY = y;
    let width = 1, height = 1, frame = 0, previous = 0;
    function save() {
        try { sessionStorage.setItem(key, JSON.stringify({active, phase, x, y})); } catch (_) {}
    }
    function draw() {
        ctx.clearRect(0, 0, width, height);
        // Concentrated color fields separated by distinct cream pockets.
        const colors = [
            [.12 + (x-.5)*1.02 + .12*Math.sin(phase), .72 + (y-.5)*.96 + .10*Math.cos(phase), '23,74,56', .66, .47],
            [.82 + (x-.5)*.94 + .10*Math.cos(phase*.8), .23 + (y-.5)*.90 + .12*Math.sin(phase*.8), '141,170,145', .64, .48],
            [.88 - (x-.5)*.88 + .11*Math.sin(phase*.7), .92 - (y-.5)*.84 - .12*Math.sin(phase*.7), '201,214,185', .60, .45],
            [.42 - (x-.5)*.35 + .07*Math.cos(phase*.9), .38 + (y-.5)*.30, '252,250,238', 1, .22],
            [.54 + (x-.5)*.40, .86 - (y-.5)*.32 + .07*Math.sin(phase), '252,250,238', 1, .25]
        ];
        for (const [a,b,color,opacity,spread] of colors) {
            const radius = Math.max(width*spread, height*spread*1.25);
            const g = ctx.createRadialGradient(a*width,b*height,0,a*width,b*height,radius);
            g.addColorStop(0, 'rgba('+color+','+opacity+')');
            g.addColorStop(.22, 'rgba('+color+','+opacity+')');
            g.addColorStop(.52, 'rgba('+color+','+(opacity*.55)+')');
            g.addColorStop(1, 'rgba('+color+',0)');
            ctx.fillStyle = g;
            ctx.fillRect(0,0,width,height);
        }
    }
    function resize() {
        width = Math.max(1, canvas.clientWidth);
        height = Math.max(1, canvas.clientHeight);
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(width*ratio);
        canvas.height = Math.round(height*ratio);
        ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
        draw();
    }
    function tick(now) {
        frame = 0;
        if (!active || document.hidden) return;
        const dt = previous ? Math.min((now-previous)/1000,.05) : 0;
        previous = now;
        phase += dt*.22;
        const smooth = 1-Math.exp(-dt*4.6);
        x += (targetX-x)*smooth;
        y += (targetY-y)*smooth;
        draw();
        frame = requestAnimationFrame(tick);
    }
    function sync() {
        toggle.setAttribute('aria-checked', String(active));
        toggle.title = active ? 'Freeze background motion' : 'Enable background motion';
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
        if (active && !document.hidden) frame = requestAnimationFrame(tick);
        else draw();
    }
    window.addEventListener('pointermove', event => {
        if (!active || event.pointerType === 'touch') return;
        targetX = Math.max(0,Math.min(1,event.clientX/width));
        targetY = Math.max(0,Math.min(1,event.clientY/height));
    }, {passive:true});
    toggle.addEventListener('click', () => {
        active = !active;
        targetX = x; targetY = y;
        sync(); save();
    });
    preference.addEventListener('change', event => {
        if (event.matches) { active = false; sync(); save(); }
    });
    window.addEventListener('resize', resize);
    window.addEventListener('pagehide', save);
    window.addEventListener('pageshow', sync);
    document.addEventListener('visibilitychange', () => { save(); sync(); });
    resize();
    // Canvas now owns the color field; avoid doubling the static fallback.
    canvas.style.background = 'transparent';
    sync();
})();
