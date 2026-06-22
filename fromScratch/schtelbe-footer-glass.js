(() => {
  "use strict";

  const schtelbeFooterGlassFilterId = "schtelbeFooterGlassDomRefraction";

  const schtelbeFooterGlassEnsureFilter = () => {
    if (document.getElementById(schtelbeFooterGlassFilterId)) {
      return;
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("schtelbeFooterGlassFilterDefs");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = `
      <filter
        id="${schtelbeFooterGlassFilterId}"
        x="-14%"
        y="-18%"
        width="128%"
        height="136%"
        color-interpolation-filters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.012 0.038"
          numOctaves="2"
          seed="19"
          result="schtelbeFooterGlassNoise"
        />
        <feGaussianBlur
          in="schtelbeFooterGlassNoise"
          stdDeviation="0.7"
          result="schtelbeFooterGlassSoftNoise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="schtelbeFooterGlassSoftNoise"
          scale="22"
          xChannelSelector="R"
          yChannelSelector="G"
          result="schtelbeFooterGlassDisplaced"
        />
        <feColorMatrix
          in="schtelbeFooterGlassDisplaced"
          type="matrix"
          values="1.08 0 0 0 0.015 0 1.08 0 0 0.015 0 0 1.16 0 0.025 0 0 0 1 0"
        />
      </filter>
    `;

    document.body.prepend(svg);
  };

  const schtelbeFooterGlassRemoveIds = (root) => {
    root.querySelectorAll("[id]").forEach((element) => {
      element.removeAttribute("id");
    });
  };

  const schtelbeFooterGlassStart = () => {
    const footer = document.querySelector("#schtelbeGlassContacts.footer-section");
    const panel = footer?.querySelector(".footer-bottom.blur-fade");
    const sourceShape = footer?.querySelector(":scope > .footer-shape");

    if (!footer || !panel || !sourceShape) {
      return;
    }

    schtelbeFooterGlassEnsureFilter();

    panel.querySelector(":scope > .schtelbeFooterGlassRefractionLayer")?.remove();

    const layer = document.createElement("div");
    const scene = document.createElement("div");
    const shapeClone = sourceShape.cloneNode(true);

    layer.className = "schtelbeFooterGlassRefractionLayer";
    scene.className = "schtelbeFooterGlassRefractionScene";
    shapeClone.classList.add("schtelbeFooterGlassRefractionShape");
    schtelbeFooterGlassRemoveIds(shapeClone);

    scene.append(shapeClone);
    layer.append(scene);
    panel.prepend(layer);

    let syncFrame = 0;
    let easeFrame = 0;
    const revealDistance = 96;
    let currentOffset = revealDistance;
    let targetOffset = revealDistance;

    const setRevealOffset = (offset) => {
      panel.style.setProperty("--schtelbeFooterGlassRevealY", `${offset.toFixed(2)}px`);
      panel.style.setProperty("--schtelbeFooterGlassSceneY", `${(-offset).toFixed(2)}px`);
    };

    const getTargetRevealOffset = (panelBounds) => {
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight || 1;
      const revealRange = Math.min(320, Math.max(180, panelBounds.height * 0.38));
      const progress = Math.min(
        1,
        Math.max(0, (viewportHeight - panelBounds.top) / revealRange)
      );

      return revealDistance * (1 - progress);
    };

    const easeRevealOffset = () => {
      easeFrame = 0;

      const delta = targetOffset - currentOffset;
      if (Math.abs(delta) < 0.08) {
        currentOffset = targetOffset;
      } else {
        currentOffset += delta * 0.12;
      }

      setRevealOffset(currentOffset);

      if (currentOffset !== targetOffset) {
        easeFrame = window.requestAnimationFrame(easeRevealOffset);
      }
    };

    const scheduleEase = () => {
      if (easeFrame) {
        return;
      }

      easeFrame = window.requestAnimationFrame(easeRevealOffset);
    };

    const sync = () => {
      syncFrame = 0;

      const footerBounds = footer.getBoundingClientRect();
      const panelBounds = panel.getBoundingClientRect();

      scene.style.width = `${footerBounds.width}px`;
      scene.style.height = `${footerBounds.height}px`;
      scene.style.setProperty("--schtelbeFooterGlassSceneMap", `translate3d(${
        footerBounds.left - panelBounds.left
      }px, ${footerBounds.top - panelBounds.top}px, 0)`);
      targetOffset = getTargetRevealOffset(panelBounds);
      scheduleEase();
    };

    const schedule = () => {
      if (syncFrame) {
        return;
      }

      syncFrame = window.requestAnimationFrame(sync);
    };

    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("load", schedule);

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(schedule);
      resizeObserver.observe(footer);
      resizeObserver.observe(panel);
      resizeObserver.observe(sourceShape);
    }

    setRevealOffset(currentOffset);
    schedule();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schtelbeFooterGlassStart, {
      once: true,
    });
  } else {
    schtelbeFooterGlassStart();
  }
})();
