(() => {
    "use strict";

    const MOBILE_QUERY = "(max-width: 768px)";
    const SCROLL_THRESHOLD = 10;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const supportsHoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mobileViewport = window.matchMedia(MOBILE_QUERY);

    function initMagneticLinks() {
        if (!supportsHoverPointer.matches || prefersReducedMotion.matches) {
            return;
        }

        const magneticItems = document.querySelectorAll(".link__menu");

        magneticItems.forEach((item) => {
            item.addEventListener("mousemove", (event) => {
                const rect = item.getBoundingClientRect();
                const offsetX = (event.clientX - (rect.left + rect.width / 2)) * 0.3;
                const offsetY = (event.clientY - (rect.top + rect.height / 2)) * 0.3;

                item.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
            });

            item.addEventListener("mouseleave", () => {
                item.style.transform = "";
            });
        });
    }

    function initNavigation() {
        const header = document.querySelector(".header");
        const hamburger = document.querySelector(".hamburger");
        const menu = document.querySelector(".list__menu");
        const menuLinks = document.querySelectorAll(".link__menu");

        if (!header || !hamburger || !menu) {
            return;
        }

        function setMenuOpen(isOpen) {
            if (isOpen && header.classList.contains("scrolled") && !mobileViewport.matches) {
                menu.classList.add("drawer-animated");
                void menu.offsetWidth;
            }

            hamburger.classList.toggle("active", isOpen);
            menu.classList.toggle("open", isOpen);
            document.body.classList.toggle("no-scroll", isOpen);
            hamburger.setAttribute("aria-expanded", String(isOpen));
            hamburger.setAttribute(
                "aria-label",
                isOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"
            );
        }

        function updateHeaderOnScroll() {
            const isScrolled = window.scrollY > SCROLL_THRESHOLD;
            header.classList.toggle("scrolled", isScrolled);

            if (!isScrolled) {
                menu.classList.remove("drawer-animated");
                if (!mobileViewport.matches && menu.classList.contains("open")) {
                    setMenuOpen(false);
                }
            }
        }

        hamburger.addEventListener("click", () => {
            setMenuOpen(!menu.classList.contains("open"));
        });

        menuLinks.forEach((link) => {
            link.addEventListener("click", () => {
                if (menu.classList.contains("open")) {
                    setMenuOpen(false);
                }
            });
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && menu.classList.contains("open")) {
                setMenuOpen(false);
                hamburger.focus();
            }
        });

        document.addEventListener("click", (event) => {
            if (!menu.classList.contains("open")) {
                return;
            }

            const clickedInsideMenu = menu.contains(event.target);
            const clickedHamburger = hamburger.contains(event.target);

            if (!clickedInsideMenu && !clickedHamburger) {
                setMenuOpen(false);
            }
        });

        mobileViewport.addEventListener("change", () => {
            if (menu.classList.contains("open")) {
                setMenuOpen(false);
            }
        });

        window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
        updateHeaderOnScroll();
    }

    function initResponsiveSocialIcons() {
        const socialIcons = document.querySelector(".contact__images");
        const mobileContainer = document.querySelector(".mobile__social");
        const desktopContainer = document.querySelector("#socialOriginal");

        if (!socialIcons || !mobileContainer || !desktopContainer) {
            return;
        }

        function placeSocialIcons(isMobile) {
            const target = isMobile ? mobileContainer : desktopContainer;
            if (!target.contains(socialIcons)) {
                target.appendChild(socialIcons);
            }
        }

        placeSocialIcons(mobileViewport.matches);
        mobileViewport.addEventListener("change", (event) => {
            placeSocialIcons(event.matches);
        });
    }

    function initScrollReveal() {
        const revealElements = document.querySelectorAll(".reveal");

        if (!revealElements.length) {
            return;
        }

        if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
            revealElements.forEach((el) => el.classList.add("active"));
            return;
        }

        document.documentElement.classList.add("js-enabled");

        const observer = new IntersectionObserver(
            (entries, currentObserver) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("active");
                        currentObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -8% 0px",
            }
        );

        revealElements.forEach((el) => observer.observe(el));
    }

    initMagneticLinks();
    initNavigation();
    initResponsiveSocialIcons();
    initScrollReveal();
})();
