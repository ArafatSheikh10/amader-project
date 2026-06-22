(() => {
  "use strict";

  const schtelbeAboutCardGlassFilterId = "schtelbeAboutCardGlassDomRefraction";
  const schtelbeAboutCardGlassTargetSelector =
    ".about-counting .item.parallax-card.grow-2, .about-counting .item.parallax-card.grow-3.last";
  const schtelbeAboutCardGlassMotionSelector = [
    ".fade-2",
    ".slide-2",
    ".slide-3",
    ".slide-4",
    ".slide-5",
    ".slide-6",
    ".slide-7",
    ".slide-left-2",
    ".slide-left-3",
    ".slide-left-4",
    ".slide-left-5",
    ".slide-left-6",
    ".slide-left-7",
    ".slide-up-2",
    ".slide-up-3",
    ".slide-up-4",
    ".slide-up-5",
    ".slide-up-6",
    ".slide-up-7",
    ".grow-2",
    ".grow-3",
    ".grow-4",
    ".grow-5",
    ".title-slide",
    ".blur-fade",
  ].join(",");

  const schtelbeAboutCardGlassEnsureFilter = () => {
    if (document.getElementById(schtelbeAboutCardGlassFilterId)) {
      return;
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.classList.add("schtelbeAboutCardGlassFilterDefs");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = `
      <filter
        id="${schtelbeAboutCardGlassFilterId}"
        x="-18%"
        y="-22%"
        width="136%"
        height="144%"
        color-interpolation-filters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.011 0.035"
          numOctaves="2"
          seed="23"
          result="schtelbeAboutCardGlassNoise"
        />
        <feGaussianBlur
          in="schtelbeAboutCardGlassNoise"
          stdDeviation="0.65"
          result="schtelbeAboutCardGlassSoftNoise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="schtelbeAboutCardGlassSoftNoise"
          scale="30"
          xChannelSelector="R"
          yChannelSelector="G"
          result="schtelbeAboutCardGlassDisplaced"
        />
        <feColorMatrix
          in="schtelbeAboutCardGlassDisplaced"
          type="matrix"
          values="1.12 0 0 0 0.02 0 1.1 0 0 0.02 0 0 1.2 0 0.03 0 0 0 1 0"
        />
      </filter>
    `;

    document.body.prepend(svg);
  };

  const schtelbeAboutCardGlassRemoveIds = (root) => {
    if (root.id) {
      root.removeAttribute("id");
    }

    root.querySelectorAll("[id]").forEach((element) => {
      element.removeAttribute("id");
    });
  };

  const schtelbeAboutCardGlassFreezeMotionState = (root) => {
    const animatedElements = root.matches(schtelbeAboutCardGlassMotionSelector)
      ? [root]
      : [];

    animatedElements.push(...root.querySelectorAll(schtelbeAboutCardGlassMotionSelector));
    animatedElements.forEach((element) => {
      element.style.opacity = "1";
      element.style.filter = "none";
      element.style.transform = "none";
      element.style.transition = "none";
      element.style.animation = "none";
    });
  };

  const schtelbeAboutCardGlassBuildSources = (section) =>
    [
      section.querySelector(":scope > .about-shape-1"),
      section.querySelector(":scope > .about-shape-2"),
      section.querySelector(".about-heading"),
    ].filter(Boolean);

  const schtelbeAboutCardGlassBuildLayer = (card, sources) => {
    card
      .querySelectorAll(
        ":scope > .schtelbeAboutCardGlassCanvas, :scope > .schtelbeAboutCardGlassDomLayer"
      )
      .forEach((element) => {
        element.remove();
      });

    const layer = document.createElement("div");
    const scene = document.createElement("div");

    layer.className = "schtelbeAboutCardGlassDomLayer";
    scene.className = "schtelbeAboutCardGlassDomScene";
    scene.style.filter = `url("#${schtelbeAboutCardGlassFilterId}") saturate(1.42) contrast(1.18) brightness(1.06)`;

    const clones = sources.map((source) => {
      const clone = source.cloneNode(true);

      clone.classList.add("schtelbeAboutCardGlassDomSource");
      clone.setAttribute("aria-hidden", "true");
      schtelbeAboutCardGlassRemoveIds(clone);
      schtelbeAboutCardGlassFreezeMotionState(clone);
      scene.append(clone);

      return {
        clone,
        source,
      };
    });

    layer.append(scene);
    card.prepend(layer);

    return {
      card,
      clones,
      scene,
    };
  };

  const schtelbeAboutCardGlassStart = () => {
    const section = document.querySelector("#schtelbeGlassAbout.about-section");
    const cards = Array.from(
      section?.querySelectorAll(schtelbeAboutCardGlassTargetSelector) || []
    );
    const sources = section ? schtelbeAboutCardGlassBuildSources(section) : [];

    if (!section || !cards.length || !sources.length) {
      return;
    }

    schtelbeAboutCardGlassEnsureFilter();

    section.querySelector(":scope > .schtelbeAboutCardGlassCanvas")?.remove();
    section.querySelectorAll(".schtelbeAboutCardGlassDomLayer").forEach((element) => {
      element.remove();
    });

    const layers = cards.map((card) =>
      schtelbeAboutCardGlassBuildLayer(card, sources)
    );
    let frame = 0;
    let liveUntil = 0;

    const sync = () => {
      frame = 0;

      const sectionBounds = section.getBoundingClientRect();

      if (!sectionBounds.width || !sectionBounds.height) {
        return;
      }

      layers.forEach(({ card, clones, scene }) => {
        const cardBounds = card.getBoundingClientRect();

        scene.style.width = `${sectionBounds.width}px`;
        scene.style.height = `${sectionBounds.height}px`;
        scene.style.transform = `translate3d(${
          sectionBounds.left - cardBounds.left
        }px, ${sectionBounds.top - cardBounds.top}px, 0)`;

        clones.forEach(({ clone, source }) => {
          const sourceBounds = source.getBoundingClientRect();

          clone.style.left = `${sourceBounds.left - sectionBounds.left}px`;
          clone.style.top = `${sourceBounds.top - sectionBounds.top}px`;
          clone.style.width = `${sourceBounds.width}px`;
          clone.style.height = `${sourceBounds.height}px`;
          clone.style.right = "auto";
          clone.style.bottom = "auto";
        });
      });

      if (performance.now() < liveUntil) {
        schedule();
      }
    };

    const schedule = () => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(sync);
    };

    const scheduleLive = () => {
      liveUntil = performance.now() + 900;
      schedule();
    };

    window.addEventListener("resize", scheduleLive);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("load", scheduleLive);

    section.querySelectorAll("img").forEach((image) => {
      if (!image.complete) {
        image.addEventListener("load", scheduleLive, { once: true });
      }
    });

    cards.forEach((card) => {
      card.addEventListener("transitionend", scheduleLive);
      card.addEventListener("animationend", scheduleLive);
    });

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(scheduleLive);

      resizeObserver.observe(section);
      cards.forEach((card) => {
        resizeObserver.observe(card);
      });
      sources.forEach((source) => {
        resizeObserver.observe(source);
      });
    }

    scheduleLive();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schtelbeAboutCardGlassStart, {
      once: true,
    });
  } else {
    schtelbeAboutCardGlassStart();
  }
})();
