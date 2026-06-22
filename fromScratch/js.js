window.gsap =
  window.gsap ||
  {
    set() {},
    to() {},
    fromTo(target, fromVars, toVars) {
      if (typeof toVars?.onComplete === "function") {
        toVars.onComplete();
      }
    },
  };

window.SplitType =
  window.SplitType ||
  function (element) {
    return { chars: [element] };
  };

$(document).ready(function () {
  "use strict";

  document.addEventListener(
    "click",
    (event) => {
      const link = event.target.closest('a[href="#"]');

      if (link) {
        event.preventDefault();
      }
    },
    true
  );

  /* ================================
     NAVBAR
  ================================ */

  window.onscroll = function() {stickyNavbar()};

  var navbar = document.querySelector(".schtelbeGlassSiteHeader");
  
  var stickyPoint = 100;
  
  function stickyNavbar() {
    if (window.pageYOffset >= stickyPoint) {
      navbar.classList.add("sticky");
    } else {
      navbar.classList.remove("sticky");
    }
  }


  
  /* ================================
     ANIMATION FUNCTION
  ================================ */
  const schtelbeEntranceAnimationsEnabled = false;

  function animate(el) {
    if (!schtelbeEntranceAnimationsEnabled) {
      el.dataset.animated = "true";
      return;
    }

    if (el.dataset.animated) return;
    el.dataset.animated = "true";

    /* -------- SLIDE -------- */
    if (
      el.classList.contains("slide-2") ||
      el.classList.contains("slide-3") ||
      el.classList.contains("slide-4") ||
      el.classList.contains("slide-5") ||
      el.classList.contains("slide-6") ||
      el.classList.contains("slide-7") ||
      el.classList.contains("slide-left-2") ||
      el.classList.contains("slide-left-3") ||
      el.classList.contains("slide-left-4") ||
      el.classList.contains("slide-left-5") ||
      el.classList.contains("slide-left-6") ||
      el.classList.contains("slide-left-7") ||
      el.classList.contains("slide-up-2") ||
      el.classList.contains("slide-up-3") ||
      el.classList.contains("slide-up-4") ||
      el.classList.contains("slide-up-5") ||
      el.classList.contains("slide-up-6") ||
      el.classList.contains("slide-up-7")
    ) {
      /* =========================
     GET INDEX AUTOMATICALLY
  ========================= */
      let match = el.className.match(/(2|3|4|5|6|7)/);
      let index = match ? parseInt(match[0]) : 2;

      let delay = index * 0.1; // 2=0.2, 3=0.3 ...

      let fromVars = {
        opacity: 0,
        filter: "blur(12px)",
      };

      let toVars = {
        opacity: 1,
        filter: "blur(0px)",
        duration: 0.6,
        delay,
        ease: "power2.out",
      };

      /* =========================
     DIRECTION DETECTION
  ========================= */

      // DEFAULT: bottom slide
      if (
        el.classList.contains("slide-2") ||
        el.classList.contains("slide-3") ||
        el.classList.contains("slide-4") ||
        el.classList.contains("slide-5") ||
        el.classList.contains("slide-6") ||
        el.classList.contains("slide-7")
      ) {
        fromVars.y = 60;
        toVars.y = 0;
      }

      // LEFT
      if (
        el.classList.contains("slide-left-2") ||
        el.classList.contains("slide-left-3") ||
        el.classList.contains("slide-left-4") ||
        el.classList.contains("slide-left-5") ||
        el.classList.contains("slide-left-6") ||
        el.classList.contains("slide-left-7")
      ) {
        fromVars.x = -60;
        toVars.x = 0;
      }

      // UP
      if (
        el.classList.contains("slide-up-2") ||
        el.classList.contains("slide-up-3") ||
        el.classList.contains("slide-up-4") ||
        el.classList.contains("slide-up-5") ||
        el.classList.contains("slide-up-6") ||
        el.classList.contains("slide-up-7")
      ) {
        fromVars.y = -60;
        toVars.y = 0;
      }

      gsap.fromTo(el, fromVars, toVars);
    }

    if (
      el.classList.contains("grow-2") ||
      el.classList.contains("grow-3") ||
      el.classList.contains("grow-4") ||
      el.classList.contains("grow-5")
    ) {
      let delay = 0.2;

      if (el.classList.contains("grow-3")) delay = 0.3;
      if (el.classList.contains("grow-4")) delay = 0.4;
      if (el.classList.contains("grow-5")) delay = 0.5;

      gsap.fromTo(
        el,
        {
          opacity: 0,
          scale: 0.88,
          filter: "blur(10px)",
        },
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.7,
          delay,
          ease: "power2.out",
        },
      );
    }

    /* -------- TITLE -------- */
    if (el.classList.contains("title-slide")) {
      const split = new SplitType(el, { types: "chars" });

      gsap.set(el, { perspective: 600 });

      gsap.fromTo(
        split.chars,
        { y: 50, opacity: 0, rotateX: 60 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.8,
          stagger: 0.015,
          delay: 0.15,
          ease: "power2.out",
        },
      );
    }

    /* -------- BLUR FADE (NEW) -------- */
    if (el.classList.contains("blur-fade")) {
      gsap.fromTo(
        el,
        { opacity: 0, filter: "blur(15px)", y: 20 },
        {
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          duration: 0.7,
          ease: "power2.out",
        },
      );
    }
  }

  /* ================================
     SCROLL OBSERVER
  ================================ */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.2 },
  );

  const schtelbeEntranceElements = document.querySelectorAll(
    ".slide-2, .slide-3, .slide-4, .slide-5, .slide-6, .slide-7," +
      ".slide-left-2, .slide-left-3, .slide-left-4, .slide-left-5, .slide-left-6, .slide-left-7," +
      ".slide-up-2, .slide-up-3, .slide-up-4, .slide-up-5, .slide-up-6, .slide-up-7," +
      ".grow-2, .grow-3, .grow-4, .grow-5," +
      ".title-slide, .blur-fade"
  );

  if (schtelbeEntranceAnimationsEnabled) {
    schtelbeEntranceElements.forEach((el) => observer.observe(el));
  } else {
    schtelbeEntranceElements.forEach((el) => {
      el.dataset.animated = "true";
      el.style.opacity = "1";
      el.style.filter = "none";
      el.style.transform = "none";
    });
  }

  /* ================================
     STICKY NAVBAR
  ================================ */
  let ticking = false;

  function handleScroll() {
    if (!legacyHeaderElement) {
      return;
    }

    let scroll = $(window).scrollTop();

    if (scroll > stickyPoint && !isSticky) {
      isSticky = true;
      header.addClass("sticky-header");

      gsap.to(legacyHeaderElement, {
        y: 0,
        duration: 0.4,
        ease: "power2.out",
      });
    }

    if (scroll <= stickyPoint && isSticky) {
      isSticky = false;

      gsap.to(legacyHeaderElement, {
        y: -80,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
          header.removeClass("sticky-header");
          gsap.set(header, { y: 0 });
        },
      });
    }
  }

  $(window).on("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        handleScroll();
        ticking = false;
      });
      ticking = true;
    }
  });

  /* ================================
     MOUSE MOVE PARALLAX (NEW)
  ================================ */

  $(".parallax-section").each(function () {
    const section = this;
    const cards = section.querySelectorAll(".parallax-card");

    section.addEventListener("mousemove", (e) => {
      let x = (e.clientX / window.innerWidth - 0.5) * 2;
      let y = (e.clientY / window.innerHeight - 0.5) * 2;

      cards.forEach((card, i) => {
        let speed = 12; // 🔽 reduced from 20 → smoother premium feel

        if (i === 0) {
          gsap.to(card, {
            x: x * speed,
            y: y * speed,
            duration: 0.8,
            ease: "power3.out",
          });
        }

        if (i === 1) {
          gsap.to(card, {
            x: -x * speed,
            y: -y * speed,
            duration: 0.8,
            ease: "power3.out",
          });
        }
      });
    });

    section.addEventListener("mouseleave", () => {
      cards.forEach((card) => {
        gsap.to(card, {
          x: 0,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
        });
      });
    });
  });
});

let aboutSection = $(".about-section");
let tickingShape = false;

$(window).on("scroll", function () {
  if (!tickingShape) {
    window.requestAnimationFrame(function () {
      let scroll = $(window).scrollTop();
      let sectionTop = aboutSection.offset()?.top || 0;
      let windowHeight = $(window).height();

      let progress = (scroll - sectionTop + windowHeight) / windowHeight;

      progress = Math.max(0, Math.min(1, progress));

      // 🔼 NOW 100px movement
      let move = -100 * progress;

      gsap.to(".about-shape-1", {
        bottom: move,
        duration: 0.6,
        ease: "power2.out",
      });

      gsap.to(".about-shape-2", {
        top: move,
        duration: 0.6,
        ease: "power2.out",
      });

      tickingShape = false;
    });

    tickingShape = true;
  }
});

$(".offer-card").on("click", function () {
  let card = $(this);
  let content = card.find(".offer-contents");

  let isOpen = card.hasClass("active");

  if (!isOpen) {
    card.addClass("active");

    // make visible first for proper height calculation
    gsap.set(content, { height: "auto" });

    gsap.fromTo(
      content,
      {
        scaleY: 0,
        opacity: 0,
        height: 0,
        paddingTop: 0,
        transformOrigin: "top",
      },
      {
        scaleY: 1,
        opacity: 1,
        height: "auto",
        paddingTop: 20,
        duration: 0.5,
        ease: "power3.out",
        onComplete: () => {
          // lock final state safely
          gsap.set(content, {
            height: "auto",
            scaleY: 1,
          });
        },
      },
    );
  } else {
    card.removeClass("active");

    gsap.to(content, {
      scaleY: 0,
      opacity: 0,
      paddingTop: 0,
      height: 0,
      duration: 0.4,
      ease: "power3.in",
    });
  }
});

(() => {
  const schtelbeGlassHeader = document.querySelector(".schtelbeGlassMainNav");
  const schtelbeGlassPageContent = document.querySelector(".schtelbeGlassPageContent");
  const schtelbeGlassHeaderRefractionLayer = document.querySelector(
    ".schtelbeGlassHeaderContentRefraction"
  );

  if (
    !schtelbeGlassHeader ||
    !schtelbeGlassPageContent ||
    !schtelbeGlassHeaderRefractionLayer
  ) {
    return;
  }

  const schtelbeGlassReflectedScene = schtelbeGlassPageContent.cloneNode(true);
  schtelbeGlassReflectedScene.classList.add(
    "schtelbeGlassHeaderContentRefractionScene"
  );
  schtelbeGlassReflectedScene.setAttribute("aria-hidden", "true");

  schtelbeGlassReflectedScene.querySelectorAll("[id]").forEach((element) => {
    element.removeAttribute("id");
  });

  schtelbeGlassReflectedScene.querySelectorAll("script").forEach((element) => {
    element.remove();
  });

  schtelbeGlassReflectedScene
    .querySelectorAll(
      ".fade-2, .slide-2, .slide-3, .slide-4, .slide-5, .slide-6, .slide-7," +
        ".slide-left-2, .slide-left-3, .slide-left-4, .slide-left-5, .slide-left-6, .slide-left-7," +
        ".slide-up-2, .slide-up-3, .slide-up-4, .slide-up-5, .slide-up-6, .slide-up-7," +
        ".grow-2, .grow-3, .grow-4, .grow-5, .title-slide, .blur-fade"
    )
    .forEach((element) => {
      element.style.opacity = "1";
      element.style.filter = "none";
      element.style.transform = "none";
    });

  schtelbeGlassHeaderRefractionLayer.append(schtelbeGlassReflectedScene);

  let schtelbeGlassFrame = 0;

  const schtelbeGlassSyncReflectedScene = () => {
    const refractionBounds = schtelbeGlassHeaderRefractionLayer.getBoundingClientRect();
    const contentBounds = schtelbeGlassPageContent.getBoundingClientRect();

    schtelbeGlassReflectedScene.style.setProperty(
      "--schtelbeGlassRefractionSceneHeight",
      document.documentElement.scrollHeight + "px"
    );
    schtelbeGlassReflectedScene.style.transform =
      "translate3d(" +
      (contentBounds.left - refractionBounds.left) +
      "px, " +
      (contentBounds.top - refractionBounds.top) +
      "px, 0)";
  };

  const schtelbeGlassScheduleSync = () => {
    if (schtelbeGlassFrame) {
      return;
    }

    schtelbeGlassFrame = window.requestAnimationFrame(() => {
      schtelbeGlassFrame = 0;
      schtelbeGlassSyncReflectedScene();
    });
  };

  schtelbeGlassSyncReflectedScene();
  window.addEventListener("scroll", schtelbeGlassScheduleSync, { passive: true });
  window.addEventListener("resize", schtelbeGlassScheduleSync);
  window.addEventListener("load", schtelbeGlassScheduleSync);

  if (document.fonts?.ready) {
    document.fonts.ready.then(schtelbeGlassScheduleSync);
  }
})();
