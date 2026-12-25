document.addEventListener("DOMContentLoaded", () => {
    const navItems = Array.from(document.querySelectorAll("#desktopNavList .nav-item"));
    const prevBtn = document.getElementById("navPrevBtn");
    const nextBtn = document.getElementById("navNextBtn");
    const mobileAccordion = document.getElementById("mobileAccordion");
    // Responsive visible count for desktop/tablet navitems bar
    let startIndex = 0;
    let visibleCount = getVisibleCount();

    const navArrowControls = document.querySelector(".nav-arrow-controls");
    const desktopNavList = document.getElementById("desktopNavList");

    function getVisibleCount() {
        const width = window.innerWidth;
        if (width >= 1440) return navItems.length;
        if (width >= 1200) return 4;
        if (width >= 992) return 3;
        if (width >= 577) return 2;
        return 0;
    }

    function updateVisibleNavItems() {
        visibleCount = getVisibleCount();
        if (visibleCount === 0) return;

        const maxStart = Math.max(0, navItems.length - visibleCount);
        if (startIndex > maxStart) startIndex = maxStart;

        navItems.forEach((item, index) => {
            const shouldShow = index >= startIndex && index < startIndex + visibleCount;
            item.classList.toggle("is-visible", shouldShow);
            if (!shouldShow) {
                item.classList.remove("is-open");
                const trigger = item.querySelector(".nav-trigger");
                if (trigger) trigger.setAttribute("aria-expanded", "false");
            }
        });

        const allVisible = visibleCount >= navItems.length;

        if (navArrowControls) {
            navArrowControls.classList.toggle("is-hidden", allVisible);
        }

        if (desktopNavList) {
            desktopNavList.classList.toggle("is-wrapped", allVisible);
        }

        if (prevBtn) prevBtn.disabled = startIndex === 0;
        if (nextBtn) nextBtn.disabled = startIndex >= maxStart;
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            startIndex = Math.max(0, startIndex - visibleCount);
            updateVisibleNavItems();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            const maxStart = Math.max(0, navItems.length - visibleCount);
            startIndex = Math.min(maxStart, startIndex + visibleCount);
            updateVisibleNavItems();
        });
    }

    // Desktop mega menu click toggle support
    navItems.forEach((item) => {
        const trigger = item.querySelector(".nav-trigger");
        if (!trigger) return;

        trigger.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = item.classList.contains("is-open");

            navItems.forEach((other) => {
                other.classList.remove("is-open");
                const otherTrigger = other.querySelector(".nav-trigger");
                if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
            });

            if (!isOpen) {
                item.classList.add("is-open");
                trigger.setAttribute("aria-expanded", "true");
            }
        });
    });

    document.addEventListener("click", () => {
        navItems.forEach((item) => {
            item.classList.remove("is-open");
            const trigger = item.querySelector(".nav-trigger");
            if (trigger) trigger.setAttribute("aria-expanded", "false");
        });
    });

    // Build mobile accordion from the desktop nav items so content stays synced
    if (mobileAccordion) {
        navItems.forEach((item, index) => {
            const title = item.querySelector(".mega-header")?.textContent.trim() || "";
            const subLinks = Array.from(item.querySelectorAll(".mega-list a"));

            const accordionItem = document.createElement("div");
            accordionItem.className = "accordion-item";

            const trigger = document.createElement("button");
            trigger.type = "button";
            trigger.className = "accordion-trigger";
            trigger.setAttribute("aria-expanded", "false");
            trigger.setAttribute("aria-controls", `mobile-cat-${index}`);
            trigger.innerHTML = `<span>${title}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i>`;

            const content = document.createElement("ul");
            content.className = "accordion-content";
            content.id = `mobile-cat-${index}`;

            subLinks.forEach((link) => {
                const li = document.createElement("li");
                const a = document.createElement("a");
                a.href = link.getAttribute("href") || "#";
                a.textContent = link.textContent.trim();
                li.appendChild(a);
                content.appendChild(li);
            });

            trigger.addEventListener("click", () => {
                const isAlreadyOpen = accordionItem.classList.contains("is-open");

                // Close all other accordion items
                mobileAccordion.querySelectorAll(".accordion-item").forEach((other) => {
                    other.classList.remove("is-open");
                    const otherTrigger = other.querySelector(".accordion-trigger");
                    if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
                });

                if (!isAlreadyOpen) {
                    accordionItem.classList.add("is-open");
                    trigger.setAttribute("aria-expanded", "true");
                }
            });

            accordionItem.appendChild(trigger);
            accordionItem.appendChild(content);
            mobileAccordion.appendChild(accordionItem);
        });
    }

    // Mobile search overlay
    const mobileSearchBtn = document.getElementById("mobileSearchBtn");
    const mobileSearchOverlay = document.getElementById("mobileSearchOverlay");
    const mobileSearchClose = document.getElementById("mobileSearchClose");
    const mobileSearchInput = document.getElementById("mobileSearchInput");

    function openSearchOverlay() {
        if (!mobileSearchOverlay) return;
        mobileSearchOverlay.classList.add("is-active");
        mobileSearchOverlay.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        setTimeout(() => mobileSearchInput?.focus(), 150);
    }

    function closeSearchOverlay() {
        if (!mobileSearchOverlay) return;
        mobileSearchOverlay.classList.remove("is-active");
        mobileSearchOverlay.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    mobileSearchBtn?.addEventListener("click", openSearchOverlay);
    mobileSearchClose?.addEventListener("click", closeSearchOverlay);
    mobileSearchOverlay?.addEventListener("click", (e) => {
        if (e.target === mobileSearchOverlay) closeSearchOverlay();
    });

    // Mobile fullscreen menu panel (top to bottom)
    const burgerBtn = document.getElementById("burgerBtn");
    const mobileMenuPanel = document.getElementById("mobileMenuPanel");
    const mobileMenuClose = document.getElementById("mobileMenuClose");

    function openMobileMenu() {
        if (!mobileMenuPanel) return;
        mobileMenuPanel.classList.add("is-open");
        mobileMenuPanel.setAttribute("aria-hidden", "false");
        burgerBtn?.setAttribute("aria-expanded", "true");
        document.body.style.overflow = "hidden";
    }

    function closeMobileMenu() {
        if (!mobileMenuPanel) return;
        mobileMenuPanel.classList.remove("is-open");
        mobileMenuPanel.setAttribute("aria-hidden", "true");
        burgerBtn?.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
    }

    burgerBtn?.addEventListener("click", openMobileMenu);
    mobileMenuClose?.addEventListener("click", closeMobileMenu);

    // Close overlays on Escape
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeSearchOverlay();
            closeMobileMenu();
        }
    });

    // Initialize and update on resize
    updateVisibleNavItems();
    window.addEventListener("resize", updateVisibleNavItems);

    // Hero 3-Slide Carousel
    const sliderTrack = document.getElementById("sliderTrack");
    const sliderPrev = document.getElementById("sliderPrev");
    const sliderNext = document.getElementById("sliderNext");
    const sliderDots = Array.from(document.querySelectorAll("#sliderDots .slider-dot"));
    const totalSlides = sliderDots.length;
    let currentSlide = 0;
    let slideTimer = null;

    function goToSlide(index) {
        if (!sliderTrack || totalSlides === 0) return;
        currentSlide = (index + totalSlides) % totalSlides;
        sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
        sliderDots.forEach((dot, i) => {
            dot.classList.toggle("is-active", i === currentSlide);
        });
    }

    function resetSlideTimer() {
        if (slideTimer) clearInterval(slideTimer);
        slideTimer = setInterval(() => goToSlide(currentSlide + 1), 4500);
    }

    sliderPrev?.addEventListener("click", () => {
        goToSlide(currentSlide - 1);
        resetSlideTimer();
    });

    sliderNext?.addEventListener("click", () => {
        goToSlide(currentSlide + 1);
        resetSlideTimer();
    });

    sliderDots.forEach((dot, index) => {
        dot.addEventListener("click", () => {
            goToSlide(index);
            resetSlideTimer();
        });
    });

    if (sliderTrack) {
        resetSlideTimer();
    }

    // Mobile "Read More" toggle for zig-zag category subitems
    document.querySelectorAll(".zigzag-read-more").forEach((btn) => {
        btn.addEventListener("click", () => {
            const subitems = btn.previousElementSibling;
            if (!subitems) return;
            const expanded = subitems.classList.toggle("is-expanded");
            btn.textContent = expanded ? "Show Less" : "Read More";
        });
    });

    // Video Popout Modal (for Hero video & OUR MACHINE VIDEOS)
    const videoPopoutModal = document.getElementById("videoPopoutModal");
    const videoPopoutFrame = document.getElementById("videoPopoutFrame");
    const videoPopoutClose = document.getElementById("videoPopoutClose");

    function openVideoPopout(url) {
        if (!videoPopoutModal || !videoPopoutFrame) return;
        videoPopoutFrame.src = url;
        videoPopoutModal.classList.add("is-open");
        videoPopoutModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeVideoPopout() {
        if (!videoPopoutModal || !videoPopoutFrame) return;
        videoPopoutModal.classList.remove("is-open");
        videoPopoutModal.setAttribute("aria-hidden", "true");
        videoPopoutFrame.src = "";
        document.body.style.overflow = "";
    }

    document.querySelectorAll(".video-popout-trigger").forEach((trigger) => {
        trigger.addEventListener("click", () => {
            const videoUrl = trigger.getAttribute("data-video");
            if (videoUrl) openVideoPopout(videoUrl);
        });
    });

    videoPopoutClose?.addEventListener("click", closeVideoPopout);
    videoPopoutModal?.addEventListener("click", (e) => {
        if (e.target === videoPopoutModal) closeVideoPopout();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeVideoPopout();
    });

    // Animated Rating Counter (0 -> 4.2) & Progress Bars on Scroll
    const reviewsSection = document.getElementById("reviews");
    const ratingCounter = document.getElementById("ratingCounter");
    const barFills = document.querySelectorAll(".reviews-section .bar-fill");
    let reviewsAnimated = false;

    function animateReviews() {
        if (reviewsAnimated) return;
        reviewsAnimated = true;

        if (ratingCounter) {
            const target = parseFloat(ratingCounter.getAttribute("data-target") || "4.2");
            const duration = 1200;
            const startTime = performance.now();

            function step(now) {
                const progress = Math.min((now - startTime) / duration, 1);
                const current = (target * progress).toFixed(1);
                ratingCounter.textContent = current;
                if (progress < 1) {
                    requestAnimationFrame(step);
                } else {
                    ratingCounter.textContent = target.toFixed(1);
                }
            }
            requestAnimationFrame(step);
        }

        barFills.forEach((bar) => {
            const width = bar.getAttribute("data-width");
            if (width) bar.style.width = width;
        });
    }

    if (reviewsSection && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    animateReviews();
                    observer.disconnect();
                }
            },
            { threshold: 0.2 }
        );
        observer.observe(reviewsSection);
    } else if (reviewsSection) {
        animateReviews();
    }

    document.querySelectorAll(".dpm-card").forEach((card) => {
        const mainMedia = card.querySelector(".dpm-main-media");
        const thumbs = card.querySelectorAll(".dpm-thumb");
        if (!mainMedia || !thumbs.length) return;

        const imgSrc = mainMedia.dataset.img;
        const ytId = mainMedia.dataset.yt;

        thumbs.forEach((thumb) => {
            thumb.addEventListener("click", () => {
                thumbs.forEach((t) => t.classList.remove("is-active"));
                thumb.classList.add("is-active");

                if (thumb.dataset.type === "video") {
                    mainMedia.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId}?autoplay=1" title="Machine Video" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
                } else {
                    mainMedia.innerHTML = `<img src="${imgSrc}" alt="${card.querySelector(".dpm-title")?.textContent || "Machine"}" loading="lazy">`;
                }
            });
        });
    });

    const searchInput = document.getElementById("desktopSearchInput");
    if (searchInput) {
        const navNames = [
            "Die Punching Machine",
            "Die Cutting Machine",
            "Carton Box Making Machine",
            "Platen Die Cutting Machine",
            "Corrugated Box Making Machine",
            "Paper Cutting Machine"
        ];
        let itemIdx = 0;
        let charIdx = 0;
        let isDeleting = false;

        function animatePlaceholder() {
            if (document.activeElement === searchInput || searchInput.value.length > 0) {
                setTimeout(animatePlaceholder, 600);
                return;
            }
            const current = navNames[itemIdx];
            if (!isDeleting) {
                charIdx++;
                searchInput.setAttribute("placeholder", `Search for ${current.slice(0, charIdx)}...`);
                if (charIdx === current.length) {
                    isDeleting = true;
                    setTimeout(animatePlaceholder, 1400);
                    return;
                }
                setTimeout(animatePlaceholder, 75);
            } else {
                charIdx--;
                searchInput.setAttribute("placeholder", `Search for ${current.slice(0, charIdx)}...`);
                if (charIdx === 0) {
                    isDeleting = false;
                    itemIdx = (itemIdx + 1) % navNames.length;
                    setTimeout(animatePlaceholder, 300);
                    return;
                }
                setTimeout(animatePlaceholder, 40);
            }
        }
        animatePlaceholder();
    }

    document.querySelectorAll(".cv-video-card").forEach((card) => {
        card.addEventListener("click", () => {
            const ytId = card.dataset.yt;
            if (!ytId) return;
            let modal = document.getElementById("dpmVideoModal");
            if (!modal) {
                modal = document.createElement("div");
                modal.id = "dpmVideoModal";
                modal.className = "dpm-video-modal";
                modal.innerHTML = `
                    <div class="dpm-video-modal-inner">
                        <button type="button" class="dpm-video-modal-close" aria-label="Close video"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
                        <iframe src="" title="Corporate Video Popout" allow="autoplay; encrypted-media" allowfullscreen></iframe>
                    </div>
                `;
                document.body.appendChild(modal);
                modal.addEventListener("click", (e) => {
                    if (e.target === modal || e.target.closest(".dpm-video-modal-close")) {
                        modal.classList.remove("is-open");
                        modal.querySelector("iframe").src = "";
                    }
                });
            }
            modal.querySelector("iframe").src = `https://www.youtube.com/embed/${ytId}?autoplay=1`;
            modal.classList.add("is-open");
        });
    });
});
