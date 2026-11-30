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

document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const track = carousel.querySelector('.carousel-track');
    const cards = Array.from(track.querySelectorAll('.preview-card'));
    const previous = carousel.querySelector('[data-prev]');
    const next = carousel.querySelector('[data-next]');
    let startIndex = 0;

    function visibleCount() {
        return Number(getComputedStyle(carousel).getPropertyValue('--visible').trim()) || 5;
    }

    function updateCarousel() {
        const visible = visibleCount();
        const maxStart = Math.max(0, cards.length - visible);
        startIndex = Math.min(startIndex, maxStart);

        // offsetLeft accounts for both card width and the CSS grid gap.
        const offset = cards[startIndex].offsetLeft - cards[0].offsetLeft;
        track.style.transform = `translateX(${-offset}px)`;

        cards.forEach((card, index) => {
            const position = index - startIndex;
            const isVisible = position >= 0 && position < visible;
            const opacity = position < 2 ? 1 : Math.max(0.4, 1 - (position - 1) * 0.2);
            card.style.opacity = isVisible ? opacity : 1;
            card.tabIndex = isVisible && card.matches('a') ? 0 : -1;
        });
        previous.disabled = startIndex === 0;
        next.disabled = startIndex >= maxStart;
    }

    previous.addEventListener('click', () => {
        startIndex = Math.max(0, startIndex - 1);
        updateCarousel();
    });
    next.addEventListener('click', () => {
        startIndex = Math.min(cards.length - visibleCount(), startIndex + 1);
        updateCarousel();
    });
    carousel.addEventListener('keydown', (event) => {
        if (event.target.closest('.preview-card')) return;
        if (event.key === 'ArrowLeft') { event.preventDefault(); previous.click(); }
        if (event.key === 'ArrowRight') { event.preventDefault(); next.click(); }
    });
    window.addEventListener('resize', updateCarousel);
    updateCarousel();
});

// ========================================
// IMAGE LIGHTBOX FOR PROJECT DETAIL PAGES
// ========================================

const lightbox = document.querySelector('.image-lightbox');
if (lightbox) {
    const expandedImage = lightbox.querySelector('.lightbox-image');
    const closeButton = lightbox.querySelector('.lightbox-close');
    let opener = null;

    document.querySelectorAll('[data-lightbox-src]').forEach((button) => {
        button.addEventListener('click', () => {
            opener = button;
            expandedImage.src = button.dataset.lightboxSrc;
            expandedImage.alt = button.dataset.lightboxAlt || 'Expanded project image';
            lightbox.showModal();
            closeButton.focus();
        });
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

document.querySelectorAll('[data-detail-carousel]').forEach((carousel) => {
    const windowEl = carousel.querySelector('.detail-carousel-window');
    const track = carousel.querySelector('.detail-carousel-track');
    const slides = Array.from(track.querySelectorAll('.detail-slide'));
    const previous = carousel.querySelector('[data-detail-prev]');
    const next = carousel.querySelector('[data-detail-next]');
    let currentIndex = 0;

    // Calculate the aspect ratio of each image once it's available.
    // This also supports future rectangular images without editing CSS.
    slides.forEach((slide) => {
        const image = slide.querySelector('img');
        const setRatio = () => {
            if (image.naturalWidth && image.naturalHeight) {
                slide.style.setProperty('--image-ratio', `${image.naturalWidth} / ${image.naturalHeight}`);
                update();
            }
        };
        if (image.complete) setRatio();
        else image.addEventListener('load', setRatio, { once: true });
    });

    function maxOffset() {
        return Math.max(0, track.scrollWidth - windowEl.clientWidth);
    }

    function update() {
        if (!slides.length) return;
        const target = slides[currentIndex].offsetLeft - slides[0].offsetLeft;
        const offset = Math.min(target, maxOffset());
        track.style.transform = `translateX(${-offset}px)`;
        previous.disabled = currentIndex === 0;
        next.disabled = offset >= maxOffset() - 1 || currentIndex === slides.length - 1;
    }

    previous.addEventListener('click', () => {
        currentIndex = Math.max(0, currentIndex - 1);
        update();
    });
    next.addEventListener('click', () => {
        currentIndex = Math.min(slides.length - 1, currentIndex + 1);
        update();
    });
    carousel.addEventListener('keydown', (event) => {
        // Don't interfere with Enter/Space on slides or buttons.
        if (event.key === 'ArrowLeft') { event.preventDefault(); previous.click(); }
        if (event.key === 'ArrowRight') { event.preventDefault(); next.click(); }
    });
    window.addEventListener('resize', update);
    update();
});
