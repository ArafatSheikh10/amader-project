(() => {
  "use strict";

  const schtelbeHeroGlassFilterId = "schtelbeHeroGlassDomRefraction";
  const schtelbeHeroGlassEdgeFilterId = "schtelbeHeroGlassEdgeDomRefraction";

  const schtelbeHeroGlassEnsureFilter = () => {
    if (document.getElementById(schtelbeHeroGlassFilterId)) {
      return;
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.classList.add("schtelbeHeroGlassFilterDefs");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = `
      <filter
        id="${schtelbeHeroGlassFilterId}"
        x="-18%"
        y="-18%"
        width="136%"
        height="136%"
        color-interpolation-filters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.01 0.034"
          numOctaves="2"
          seed="31"
          result="schtelbeHeroGlassNoise"
        />
        <feGaussianBlur
          in="schtelbeHeroGlassNoise"
          stdDeviation="0.72"
          result="schtelbeHeroGlassSoftNoise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="schtelbeHeroGlassSoftNoise"
          scale="42"
          xChannelSelector="R"
          yChannelSelector="G"
          result="schtelbeHeroGlassDisplaced"
        />
        <feColorMatrix
          in="schtelbeHeroGlassDisplaced"
          type="matrix"
          values="1.025 0 0 0 0.004 0 1.02 0 0 0.004 0 0 1.04 0 0.006 0 0 0 1 0"
        />
      </filter>
      <filter
        id="${schtelbeHeroGlassEdgeFilterId}"
        x="-26%"
        y="-26%"
        width="152%"
        height="152%"
        color-interpolation-filters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.019 0.064"
          numOctaves="2"
          seed="43"
          result="schtelbeHeroGlassEdgeNoise"
        />
        <feGaussianBlur
          in="schtelbeHeroGlassEdgeNoise"
          stdDeviation="0.6"
          result="schtelbeHeroGlassEdgeSoftNoise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="schtelbeHeroGlassEdgeSoftNoise"
          scale="92"
          xChannelSelector="R"
          yChannelSelector="G"
          result="schtelbeHeroGlassEdgeDisplaced"
        />
        <feColorMatrix
          in="schtelbeHeroGlassEdgeDisplaced"
          type="matrix"
          values="1.02 0 0 0 0.003 0 1.018 0 0 0.003 0 0 1.035 0 0.005 0 0 0 1 0"
        />
      </filter>
    `;

    document.body.prepend(svg);
  };

  const schtelbeHeroGlassRemoveIds = (root) => {
    if (root.id) {
      root.removeAttribute("id");
    }

    root.querySelectorAll("[id]").forEach((element) => {
      element.removeAttribute("id");
    });
  };

  const schtelbeHeroGlassParseOrigin = (value, fallbackX, fallbackY) => {
    const [rawX, rawY] = value.split(" ");
    const originX = Number.parseFloat(rawX);
    const originY = Number.parseFloat(rawY);

    return {
      x: Number.isFinite(originX) ? originX : fallbackX,
      y: Number.isFinite(originY) ? originY : fallbackY,
    };
  };

  const schtelbeHeroGlassParseMatrix = (value) => {
    if (!value || value === "none") {
      return {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
      };
    }

    const matches = value.match(/matrix\(([^)]+)\)/);

    if (!matches) {
      return {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
      };
    }

    const [a, b, c, d] = matches[1]
      .split(",")
      .map((number) => Number.parseFloat(number.trim()));

    if (![a, b, c, d].every(Number.isFinite)) {
      return {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
      };
    }

    return {
      a,
      b,
      c,
      d,
    };
  };

  const schtelbeHeroGlassBuildSceneTransform = (glass) => {
    const style = window.getComputedStyle(glass);
    const matrix = schtelbeHeroGlassParseMatrix(style.transform);
    const origin = schtelbeHeroGlassParseOrigin(
      style.transformOrigin,
      glass.offsetWidth * 0.5,
      glass.offsetHeight * 0.5
    );
    const det = matrix.a * matrix.d - matrix.b * matrix.c || 1;
    const inverse = {
      a: matrix.d / det,
      b: -matrix.b / det,
      c: -matrix.c / det,
      d: matrix.a / det,
    };
    const parentX = glass.offsetLeft + origin.x;
    const parentY = glass.offsetTop + origin.y;
    const e = origin.x - (inverse.a * parentX + inverse.c * parentY);
    const f = origin.y - (inverse.b * parentX + inverse.d * parentY);

    return `matrix(${inverse.a}, ${inverse.b}, ${inverse.c}, ${inverse.d}, ${e}, ${f})`;
  };

  const schtelbeHeroGlassStart = () => {
    const hero = document.querySelector("#schtelbeGlassHome.hero-section");
    const glass = hero?.querySelector(":scope > .schtelbeHeroGlassShape");
    const source = hero?.querySelector(":scope > .hero-bg");
    const titleSource = hero?.querySelector(":scope .hero-content h2");

    if (!hero || !glass || !source) {
      return;
    }

    schtelbeHeroGlassEnsureFilter();
    glass
      .querySelectorAll(
        ":scope > .schtelbeHeroGlassRefractionLayer, :scope > .schtelbeHeroGlassEdgeRefractionLayer, :scope > .schtelbeHeroGlassClearRefractionLayer, :scope > .schtelbeHeroGlassTitleLayer"
      )
      .forEach((element) => {
        element.remove();
      });

    const layer = document.createElement("div");
    const scene = document.createElement("div");
    const clone = source.cloneNode(true);
    const edgeLayer = document.createElement("div");
    const edgeScene = document.createElement("div");
    const edgeClone = source.cloneNode(true);
    const clearLayer = document.createElement("div");
    const clearScene = document.createElement("div");
    const clearClone = source.cloneNode(true);
    const titleLayer = document.createElement("div");
    const titleScene = document.createElement("div");
    const titleClone = titleSource?.cloneNode(true);

    layer.className = "schtelbeHeroGlassRefractionLayer";
    scene.className = "schtelbeHeroGlassRefractionScene";
    clone.classList.add("schtelbeHeroGlassSource");
    clone.setAttribute("aria-hidden", "true");
    schtelbeHeroGlassRemoveIds(clone);

    edgeLayer.className = "schtelbeHeroGlassEdgeRefractionLayer";
    edgeScene.className = "schtelbeHeroGlassEdgeRefractionScene";
    edgeClone.classList.add("schtelbeHeroGlassSource");
    edgeClone.setAttribute("aria-hidden", "true");
    schtelbeHeroGlassRemoveIds(edgeClone);

    clearLayer.className = "schtelbeHeroGlassClearRefractionLayer";
    clearScene.className = "schtelbeHeroGlassClearRefractionScene";
    clearClone.classList.add("schtelbeHeroGlassSource");
    clearClone.setAttribute("aria-hidden", "true");
    schtelbeHeroGlassRemoveIds(clearClone);

    titleLayer.className = "schtelbeHeroGlassTitleLayer";
    titleScene.className = "schtelbeHeroGlassTitleScene";
    if (titleClone) {
      titleClone.classList.add("schtelbeHeroGlassTitleSource");
      titleClone.setAttribute("aria-hidden", "true");
      schtelbeHeroGlassRemoveIds(titleClone);
    }

    scene.append(clone);
    layer.append(scene);
    edgeScene.append(edgeClone);
    edgeLayer.append(edgeScene);
    clearScene.append(clearClone);
    clearLayer.append(clearScene);
    if (titleClone) {
      titleScene.append(titleClone);
      titleLayer.append(titleScene);
    }
    glass.prepend(layer);
    layer.after(edgeLayer);
    edgeLayer.after(clearLayer);
    if (titleClone) {
      clearLayer.after(titleLayer);
    }

    let frame = 0;
    let liveUntil = 0;

    const setScrollOffset = (heroBounds) => {
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 1;
      const scrollProgress = Math.min(
        1,
        Math.max(0, -heroBounds.top / Math.max(heroBounds.height, 1))
      );
      const visibleProgress = Math.min(
        1,
        Math.max(
          0,
          (viewportHeight - heroBounds.top) / Math.max(viewportHeight + heroBounds.height, 1)
        )
      );
      const offset = scrollProgress * 72 + (visibleProgress - 0.5) * 18;

      glass.style.setProperty("--schtelbeHeroGlassScrollY", `${offset.toFixed(2)}px`);
    };

    const sync = () => {
      frame = 0;

      let heroBounds = hero.getBoundingClientRect();

      setScrollOffset(heroBounds);
      heroBounds = hero.getBoundingClientRect();

      const sourceBounds = source.getBoundingClientRect();
      const sourceStyle = window.getComputedStyle(source);

      scene.style.width = `${heroBounds.width}px`;
      scene.style.height = `${heroBounds.height}px`;
      scene.style.transform = schtelbeHeroGlassBuildSceneTransform(glass);
      edgeScene.style.width = `${heroBounds.width}px`;
      edgeScene.style.height = `${heroBounds.height}px`;
      edgeScene.style.transform = schtelbeHeroGlassBuildSceneTransform(glass);
      clearScene.style.width = `${heroBounds.width}px`;
      clearScene.style.height = `${heroBounds.height}px`;
      clearScene.style.transform = schtelbeHeroGlassBuildSceneTransform(glass);
      if (titleClone) {
        titleScene.style.width = `${heroBounds.width}px`;
        titleScene.style.height = `${heroBounds.height}px`;
        titleScene.style.transform = schtelbeHeroGlassBuildSceneTransform(glass);
      }

      [clone, edgeClone, clearClone].forEach((currentClone) => {
        currentClone.style.left = `${sourceBounds.left - heroBounds.left}px`;
        currentClone.style.top = `${sourceBounds.top - heroBounds.top}px`;
        currentClone.style.width = `${sourceBounds.width}px`;
        currentClone.style.height = `${sourceBounds.height}px`;
        currentClone.style.right = "auto";
        currentClone.style.bottom = "auto";
        currentClone.style.transform = sourceStyle.transform;
        currentClone.style.transformOrigin = sourceStyle.transformOrigin;
      });

      if (titleClone && titleSource) {
        const titleBounds = titleSource.getBoundingClientRect();

        titleClone.style.left = `${titleBounds.left - heroBounds.left}px`;
        titleClone.style.top = `${titleBounds.top - heroBounds.top}px`;
        titleClone.style.width = `${titleBounds.width}px`;
        titleClone.style.height = `${titleBounds.height}px`;
      }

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
      liveUntil = performance.now() + 5400;
      schedule();
    };

    window.addEventListener("resize", scheduleLive);
    window.addEventListener("scroll", scheduleLive, { passive: true });
    window.addEventListener("load", scheduleLive);

    source.querySelectorAll("img").forEach((image) => {
      if (!image.complete) {
        image.addEventListener("load", scheduleLive, { once: true });
      }
    });

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(scheduleLive);

      resizeObserver.observe(hero);
      resizeObserver.observe(glass);
      resizeObserver.observe(source);
    }

    window.requestAnimationFrame(() => {
      hero.classList.add("schtelbeHeroTitleVisible");
      glass.classList.add("schtelbeHeroGlassShapeVisible");
      scheduleLive();
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schtelbeHeroGlassStart, {
      once: true,
    });
  } else {
    schtelbeHeroGlassStart();
  }
})();
