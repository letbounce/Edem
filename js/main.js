(() => {
  const grid = document.querySelector(".catalog-grid");
  let cards = [];
  const toggle = document.getElementById("festive-toggle");
  const decor = document.getElementById("festive-decor");
  const catalogOrnaments = document.getElementById("catalog-ornaments");
  const canvas = document.getElementById("snow-canvas");
  const sparkLayer = document.getElementById("spark-layer");
  const lightbox = document.getElementById("product-lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDescription = document.getElementById("lightbox-description");
  const lightboxPrice = document.getElementById("lightbox-price");
  const closeButton = lightbox.querySelector(".lightbox__close");
  const previousButton = lightbox.querySelector(".lightbox__nav--previous");
  const nextButton = lightbox.querySelector(".lightbox__nav--next");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!grid || !decor || !catalogOrnaments || !canvas || !sparkLayer || !lightbox) {
    console.error("The catalog or a required page control is missing.");
    return;
  }

  let savedPreference = null;
  if (toggle) {
    try {
      savedPreference = window.localStorage.getItem("edem-festive-atmosphere");
    } catch (error) {
      console.warn("Could not read the festive atmosphere preference.", error);
    }
  }

  let atmosphereEnabled = Boolean(toggle)
    && (savedPreference === null || savedPreference === "true");
  let snowFrame = 0;
  let activeCardIndex = 0;
  let previousFocus = null;
  let lightboxIsOpen = false;
  let snowflakes = [];
  let context = canvas.getContext("2d");
  let ornamentFrame = 0;
  let cursorPosition = null;
  let ornaments = [];
  let catalogOrnamentObserver = null;
  const canHover = window.matchMedia("(hover: hover)");
  const motifs = [
    '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M8 3.5 12 7l4-3.5M8 20.5 12 17l4 3.5M3.3 12l4-1M20.7 12l-4-1"/>',
    '<path d="m12 2 2.7 6.1 6.6.6-5 4.4 1.5 6.5-5.8-3.4-5.8 3.4 1.5-6.5-5-4.4 6.6-.6L12 2Z"/>',
    '<path d="M12 22c1-5 3-9 8-14M12 18c-2-2-4-3-7-3m10-2c-2-2-3-4-3-7m1 12c2-1 4-1 6 0M9 10C7 8 6 6 6 4"/>',
    '<path d="M12 22V8a5 5 0 1 1 5 5h-2"/>',
    '<path d="M12 7v14m-4-14h8l-1-4H9l-1 4Z"/><circle cx="12" cy="14" r="5"/>',
  ];
  const catalogMotifs = [
    { color: "#C59F59", paths: '<path d="M12 22c1-5 3-9 8-14M12 18c-2-2-4-3-7-3m10-2c-2-2-3-4-3-7m1 12c2-1 4-1 6 0M9 10C7 8 6 6 6 4"/>' },
    { color: "#7E9E89", paths: '<path d="M12 22c0-7 2-13 8-19M12 17 7 11m7 1 5-5m-8 9-6-2m10-5 4 1"/>' },
    { color: "#C59F59", paths: '<path d="M12 3 8 6l4 3 4-3-4-3Zm0 6-4 3 4 3 4-3-4-3Zm0 6-4 3 4 3 4-3-4-3Z"/><path d="M12 1v2m0 18v2"/>' },
    { color: "#7E9E89", paths: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M8 3.5 12 7l4-3.5M8 20.5 12 17l4 3.5"/>' },
    { color: "#C59F59", paths: '<path d="M12 2v4m-3-4h6m-3 4v3"/><circle cx="12" cy="15" r="6"/><path d="m8 11 8 8"/>' },
    { color: "#7E9E89", paths: '<path d="m12 2 2.4 6.1 6.6.5-5 4.3 1.6 6.4-5.6-3.4-5.6 3.4 1.6-6.4-5-4.3 6.6-.5L12 2Z"/>' },
    { color: "#C59F59", paths: '<path d="M12 3c-3 3-6 7-6 11a6 6 0 0 0 12 0c0-4-3-8-6-11Z"/><path d="M9 15c1 2 3 3 5 2"/>' },
    { color: "#7E9E89", paths: '<path d="M8 3c0 3 8 3 8 6s-8 3-8 6 8 3 8 6M8 3v18m8-18v18"/><path d="M6 3h12M6 21h12"/>' },
    { color: "#C59F59", paths: '<circle cx="12" cy="15" r="6"/><path d="M10 9V5h4v4m-2-4V2m-3 13 2 2 4-4"/>' },
    { color: "#7E9E89", paths: '<circle cx="12" cy="12" r="8"/><path d="M12 4V1m-2 0h4m-2 11 3-3m-3 3 2 3m-5-5-2-2"/>' },
    { color: "#C59F59", paths: '<path d="M12 22V3m0 3L6 10m6-2 6 3m-6 2-7 4m7-1 7 4M12 6 9 3m3 1 3-3"/>' },
    { color: "#7E9E89", paths: '<path d="M12 3c-3 3-6 7-6 11a6 6 0 0 0 12 0c0-4-3-8-6-11Z"/><path d="m9 10 3 2 3-2m-7 5 4 2 4-2"/>' },
    { color: "#C59F59", paths: '<circle cx="12" cy="6" r="3"/><path d="M9 9 7 12l3 2-2 3 4 2 4-2-2-3 3-2-2-3m-5 5v5m-4-5-3 2m11-2 3 2"/><circle cx="11" cy="6" r=".3"/><circle cx="13" cy="6" r=".3"/>' },
    { color: "#7E9E89", paths: '<path d="M4 12h16M8 8l8 8m0-8-8 8"/><path d="M4 12c-2-2-2-4 0-5l3 5-3 5c-2-1-2-3 0-5Zm16 0c2-2 2-4 0-5l-3 5 3 5c2-1 2-3 0-5Z"/>' },
    { color: "#C59F59", paths: '<path d="M6 10h12l-1 10H7L6 10Zm2 0a4 4 0 0 1 8 0M9 14h.1m3 2h.1m3-2h.1"/>' },
    { color: "#7E9E89", paths: '<path d="M12 3c-2 3-6 5-6 10a6 6 0 0 0 12 0c0-5-4-7-6-10Z"/><path d="M9 13c1 1 2 1 3 0s2-1 3 0m-6 3c1 1 2 1 3 0s2-1 3 0"/>' },
    { color: "#C59F59", paths: '<path d="M4 20 18 6m-2-2 4 4M2 22l4-1-3-3-1 4Z"/><path d="m7 17 2 2m2-6 2 2m2-6 2 2"/>' },
    { color: "#7E9E89", paths: '<path d="M12 3 9 7l3 3-4 3 4 3-3 4m3-17 3 4-3 3 4 3-4 3 3 4"/><path d="M6 21h12"/>' },
    { color: "#C59F59", paths: '<path d="M8 21V8a4 4 0 1 1 8 0v2a4 4 0 1 0 8 0V8"/><path d="M8 16h8m0-5h7M8 11h5"/>' },
    { color: "#7E9E89", paths: '<path d="m12 2 2.4 6.1 6.6.5-5 4.3 1.6 6.4-5.6-3.4-5.6 3.4 1.6-6.4-5-4.3 6.6-.5L12 2Z"/><path d="m9 12 2 2 4-4"/>' },
    { color: "#C59F59", paths: '<circle cx="12" cy="5" r="3"/><path d="m9 8-3 3 2 3-2 3 6 5 6-5-2-3 2-3-3-3m-3 5v8m-4-7h.1m8 0h.1m-4 4h.1"/>' },
    { color: "#7E9E89", paths: '<path d="M5 11h14l-2 10H7L5 11Z"/><path d="M6 11c0-3 3-4 6-4s6 1 6 4m-9-5c0-2 2-3 3-4m2 4c0-2 2-3 3-4"/><path d="M9 15h.1m3 2h.1m3-2h.1"/>' },
    { color: "#C59F59", paths: '<path d="M4 10c0-2 3-3 8-3s8 1 8 3v4c0 2-3 3-8 3s-8-1-8-3v-4Z"/><path d="M4 10c0 2 3 3 8 3s8-1 8-3m-16 4c0 2 3 3 8 3s8-1 8-3"/>' },
    { color: "#7E9E89", paths: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="m8 6 1 2m6-2-1 2m-8 4h2m10 0h-2m-7 6 1-2m6 2-1-2"/>' },
    { color: "#C59F59", paths: '<path d="m3 14 9-9 9 9-9 6-9-6Z"/><path d="M3 14h18m-9-9v15m-4-3 4 3 4-3"/><path d="M8 8V4m0 0-2 2m2-2 2 2"/>' },
    { color: "#7E9E89", paths: '<path d="M4 9h16v12H4z"/><path d="M3 9 12 3l9 6m-9-6v18m-8-9h16"/><path d="M8 5 6 7m10-2 2 2"/>' },
    { color: "#C59F59", paths: '<path d="M12 3c-3 3-6 6-6 11a6 6 0 0 0 12 0c0-5-3-8-6-11Z"/><path d="M9 14c2-2 4-2 6 0m-6 3c2-2 4-2 6 0"/>' },
    { color: "#7E9E89", paths: '<path d="M12 3c-5 0-8 4-8 9s3 9 8 9 8-4 8-9-3-9-8-9Z"/><path d="M12 3c-2 4-2 14 0 18M6 8c4 2 8 2 12 0M6 16c4-2 8-2 12 0"/>' },
    { color: "#C59F59", paths: '<path d="M5 11h14v10H5z"/><path d="M4 11c0-3 3-5 8-5s8 2 8 5m-8-5c0-2 2-3 4-3"/><path d="M9 15h.1m3 2h.1m3-2h.1"/>' },
    { color: "#7E9E89", paths: '<path d="M12 2v3m-3-3h6m-3 3 5 4v7a5 5 0 0 1-10 0V9l5-4Z"/><path d="M7 12c3 2 7 2 10 0m-5 5v4"/>' },
    { color: "#C59F59", paths: '<circle cx="12" cy="12" r="9"/><path d="M12 3v2m-6 0 2 2m8-2-2 2M4 12h2m12 0h2M6 18l2-2m8 2-2-2"/><path d="m9 13 2 2 4-5"/>' },
    { color: "#7E9E89", paths: '<path d="M12 3a9 9 0 0 0-9 9v8h18v-8a9 9 0 0 0-9-9Z"/><path d="M8 20v-6a4 4 0 0 1 8 0v6m-10-9c2-1 4-1 6 0m2-5 2-2m-9 3L5 5"/><circle cx="12" cy="11" r="1"/>' },
    { color: "#C59F59", paths: '<path d="M8 4 4 8l4 4-4 4 4 4m8-16 4 4-4 4 4 4-4 4"/><path d="M8 4h8m-8 16h8M8 12h8"/>' },
    { color: "#7E9E89", paths: '<path d="M5 14c0-5 3-9 7-9s7 4 7 9v5H5v-5Z"/><path d="M8 14c1-2 2-2 4 0s3 2 4 0m-8 5v2m8-2v2"/><circle cx="9" cy="10" r=".7"/><circle cx="15" cy="10" r=".7"/>' },
    { color: "#C59F59", paths: '<path d="M5 20 19 6M3 22l5-2-3-3-2 5Zm12-17 4 4m-2-6 4 4"/><path d="M8 15 10 17m2-6 2 2m2-6 2 2"/><path d="m4 8 2-2 2 2-2 2-2-2Z"/>' },
    { color: "#7E9E89", paths: '<path d="M4 17c0-2 2-4 4-4s4 2 4 4-2 4-4 4-4-2-4-4Zm8-9c0-2 2-4 4-4s4 2 4 4-2 4-4 4-4-2-4-4Z"/><path d="m10 14 4-4m-5 7h.1m7-9h.1"/>' },
    { color: "#C59F59", paths: '<path d="m12 3 2.2 5.2 5.6.4-4.3 3.6 1.4 5.4-4.9-2.9-4.9 2.9 1.4-5.4-4.3-3.6 5.6-.4L12 3Z"/><circle cx="12" cy="11" r="2"/>' },
    { color: "#7E9E89", paths: '<path d="M6 4c0 2 12 2 12 5s-12 3-12 6 12 3 12 5M6 4v16m12-16v16"/><path d="M9 8h6m-6 8h6"/>' },
    { color: "#C59F59", paths: '<path d="M6 20V9l6-5 6 5v11H6Z"/><path d="M4 9h16M9 20v-6h6v6m-7-8h.1m7 0h.1M9 5l3 3 3-3"/>' },
    { color: "#7E9E89", paths: '<path d="M12 3v3m-3-3h6m-9 5h12l-1 13H7L6 8Z"/><path d="M8 13c2-2 6-2 8 0m-7 3c2-1 4-1 6 0"/><circle cx="10" cy="11" r=".6"/><circle cx="14" cy="11" r=".6"/>' },
    { color: "#C59F59", paths: '<path d="M12 2v3m0 0 4 3 3-1m-7-2L8 8 5 7m7 1v5m0 0 5 2 2 3m-7-5-5 2-2 3m7-5v7m-5 0h10"/>' },
    { color: "#7E9E89", paths: '<path d="M12 3c-5 0-8 3-8 8 0 6 8 10 8 10s8-4 8-10c0-5-3-8-8-8Z"/><path d="m8 11 2 2 4-4m-6 7h8"/>' },
    { color: "#C59F59", paths: '<path d="M4 11h16v10H4z"/><path d="M3 11c0-3 3-5 9-5s9 2 9 5m-9-5V3m-4 6h.1m8 0h.1m-6 4h.1m4 0h.1"/>' },
    { color: "#7E9E89", paths: '<path d="M4 20c0-5 3-8 8-8s8 3 8 8H4Z"/><path d="M7 12c0-3 2-6 5-9 3 3 5 6 5 9m-8 4h.1m6 0h.1"/>' },
    { color: "#C59F59", paths: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17"/><path d="m9 3 3 4 3-4M3 11l4 1-2 4m16-4-4 1 2 4m-9 4 2-4 3 4"/>' },
    { color: "#7E9E89", paths: '<path d="M6 5h12v15H6z"/><path d="M6 9h12m-8-4v4m4-4v4"/><path d="M9 13h.1m3 0h.1m3 0h.1m-6 3h.1m3 0h.1m3 0h.1"/>' },
    { color: "#C59F59", paths: '<path d="M7 21V9a5 5 0 1 1 10 0v12m-10-4h10M7 13h10"/><path d="M9 9h.1m5 0h.1m-3 8v4"/>' },
    { color: "#7E9E89", paths: '<path d="M12 3 4 8v8l8 5 8-5V8l-8-5Z"/><path d="m4 8 8 5 8-5m-8 5v8m-4-15 8 5"/><circle cx="12" cy="9" r="1"/>' },
    { color: "#C59F59", paths: '<path d="M5 7h14l-1 14H6L5 7Zm-1 0 2-4h12l2 4"/><path d="M9 11c2-2 4-2 6 0m-6 4c2-2 4-2 6 0"/>' },
    { color: "#7E9E89", paths: '<path d="M3 12c3-4 6-4 9 0s6 4 9 0m-18 5c3-4 6-4 9 0s6 4 9 0"/><circle cx="6" cy="7" r="2"/><circle cx="18" cy="7" r="2"/>' },
    { color: "#C59F59", paths: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M8 3.5 12 7l4-3.5M8 20.5 12 17l4 3.5"/><circle cx="12" cy="12" r="2"/>' },
    { color: "#7E9E89", paths: '<path d="M3 19 12 4l9 15H3Z"/><path d="M7 15h10m-7-4h4m-2-7v3"/><circle cx="12" cy="17" r="1"/>' },
  ];

  const resetOrnamentParallax = () => {
    cursorPosition = null;
    if (ornamentFrame) window.cancelAnimationFrame(ornamentFrame);
    ornamentFrame = 0;
    ornaments.forEach((ornament) => {
      ornament.x = 0;
      ornament.y = 0;
      ornament.rotation = 0;
      ornament.element.style.transform = "";
    });
  };

  const setAtmosphere = (enabled, persist = false) => {
    atmosphereEnabled = enabled;
    if (toggle) toggle.checked = enabled;
    document.body.classList.toggle("festive-mode", enabled);
    if (persist) {
      try {
        window.localStorage.setItem("edem-festive-atmosphere", String(enabled));
      } catch (error) {
        console.warn("Could not save the festive atmosphere preference.", error);
      }
    }
    if (enabled) {
      startSnow();
    } else {
      stopSnow();
      resetOrnamentParallax();
    }
  };

  const makeDecorations = () => {
    decor.replaceChildren();
    decor.style.height = `${Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)}px`;
    const count = window.innerWidth < 600 ? 12 : 20;

    for (let index = 0; index < count; index += 1) {
      const item = document.createElement("span");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const position = (index + 0.5) / count;
      const left = (index * 47 + 13) % 94;

      item.className = "festive-decor__item";
      item.setAttribute("aria-hidden", "true");
      item.style.left = `${left}%`;
      item.style.top = `${position * decor.clientHeight}px`;
      item.style.setProperty("--item-size", `${18 + ((index * 7) % 21)}px`);
      item.style.setProperty("--item-duration", `${11 + (index % 7) * 2}s`);
      item.style.setProperty("--item-delay", `${-((index * 3) % 15)}s`);
      item.style.setProperty("--item-opacity", `${0.05 + (index % 5) * 0.01}`);
      item.style.setProperty("--item-color", index % 2 === 0 ? "#C59F59" : "#7E9E89");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.innerHTML = motifs[index % motifs.length];
      item.append(svg);
      decor.append(item);
    }
  };

  const makeCatalogOrnaments = () => {
    catalogOrnamentObserver?.disconnect();
    catalogOrnaments.replaceChildren();
    const height = catalogOrnaments.clientHeight;
    const width = catalogOrnaments.clientWidth;
    const count = Math.max(19, Math.ceil((height / window.innerHeight) * 19));
    const placements = Array.from({ length: count }, (_, index) => {
      const verticalPosition = (index + 0.5) / count;
      const left = 2 + ((index * 37 + Math.floor(index / 96) * 19) % 96);
      return [left, verticalPosition];
    });
    ornaments = placements.map(([left, verticalPosition], index) => {
      const wrapper = document.createElement("span");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const motif = catalogMotifs[index % catalogMotifs.length];
      const size = 30 + ((index * 29) % 45);
      const baseX = (width * left) / 100;
      const baseY = height * verticalPosition;
      const rotation = ((index * 37) % 55) - 27;

      wrapper.className = "bg-ornament-wrap";
      wrapper.setAttribute("aria-hidden", "true");
      wrapper.style.left = `${left}%`;
      wrapper.style.top = `${verticalPosition * 100}%`;
      wrapper.style.setProperty("--ornament-size", `${size}px`);
      wrapper.style.setProperty("--ornament-opacity", `${0.18 + (index % 4) * 0.02}`);
      wrapper.style.setProperty("--ornament-delay", `${-((index * 7) % 23)}s`);
      wrapper.style.setProperty("--ornament-duration", `${8 + ((index * 7) % 9)}s`);
      wrapper.style.setProperty("--ornament-rotation", `${rotation}deg`);
      svg.classList.add("bg-ornament-svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", motif.color);
      svg.setAttribute("stroke-width", "1.2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.innerHTML = motif.paths;
      wrapper.append(svg);
      catalogOrnaments.append(wrapper);
      return { element: wrapper, baseX, baseY, x: 0, y: 0, rotation: 0 };
    });

    if ("IntersectionObserver" in window) {
      catalogOrnamentObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-in-view", entry.isIntersecting);
        });
      }, { rootMargin: "160px 0px", threshold: 0 });
      ornaments.forEach(({ element }) => {
        catalogOrnamentObserver.observe(element.firstElementChild);
      });
    }
  };

  const updateOrnamentParallax = () => {
    ornamentFrame = 0;
    if (!cursorPosition || !atmosphereEnabled || reducedMotion.matches || !canHover.matches) {
      return;
    }

    const bounds = catalogOrnaments.getBoundingClientRect();
    let hasMovement = false;
    ornaments.forEach((ornament) => {
      const centerX = bounds.left + ornament.baseX;
      const centerY = bounds.top + ornament.baseY;
      const distanceX = centerX - cursorPosition.x;
      const distanceY = centerY - cursorPosition.y;
      const distance = Math.hypot(distanceX, distanceY);
      const influence = Math.max(0, 1 - distance / 240);
      const displacement = 26 * influence;
      const targetX = distance === 0 ? 0 : (distanceX / distance) * displacement;
      const targetY = distance === 0 ? 0 : (distanceY / distance) * displacement;
      const targetRotation = Math.sign(distanceX) * 4 * influence;

      ornament.x += (targetX - ornament.x) * 0.07;
      ornament.y += (targetY - ornament.y) * 0.07;
      ornament.rotation += (targetRotation - ornament.rotation) * 0.07;
      ornament.element.style.transform = `translate3d(${ornament.x}px, ${ornament.y}px, 0) rotate(${ornament.rotation}deg)`;
      if (Math.abs(ornament.x - targetX) > 0.15
        || Math.abs(ornament.y - targetY) > 0.15
        || Math.abs(ornament.rotation - targetRotation) > 0.08) {
        hasMovement = true;
      }
    });

    if (hasMovement) {
      ornamentFrame = window.requestAnimationFrame(updateOrnamentParallax);
    } else {
      cursorPosition = null;
    }
  };

  const handleCatalogPointerMove = (event) => {
    if (!atmosphereEnabled || reducedMotion.matches || !canHover.matches) {
      return;
    }
    cursorPosition = { x: event.clientX, y: event.clientY };
    if (!ornamentFrame) {
      ornamentFrame = window.requestAnimationFrame(updateOrnamentParallax);
    }
  };

  const resizeSnow = () => {
    if (!context) {
      return;
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = window.innerWidth < 600 ? 22 : 42;
    snowflakes = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: 0.8 + Math.random() * 1.8,
      speed: 0.25 + Math.random() * 0.65,
      drift: -0.2 + Math.random() * 0.4,
      opacity: 0.2 + Math.random() * 0.35,
      color: index % 2 === 0 ? "#C59F59" : "#163622",
    }));
  };

  const drawSnow = () => {
    if (!atmosphereEnabled || reducedMotion.matches || !context) {
      stopSnow();
      return;
    }
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const flake of snowflakes) {
      flake.y += flake.speed;
      flake.x += flake.drift;
      if (flake.y > window.innerHeight + 4) {
        flake.y = -4;
        flake.x = Math.random() * window.innerWidth;
      }
      if (flake.x < -4) flake.x = window.innerWidth + 4;
      if (flake.x > window.innerWidth + 4) flake.x = -4;
      context.globalAlpha = flake.opacity;
      context.fillStyle = flake.color;
      context.shadowColor = flake.color;
      context.shadowBlur = 1.5;
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    context.shadowBlur = 0;
    snowFrame = window.requestAnimationFrame(drawSnow);
  };

  function startSnow() {
    if (atmosphereEnabled && !reducedMotion.matches && context && snowFrame === 0) {
      snowFrame = window.requestAnimationFrame(drawSnow);
    }
  }

  function stopSnow() {
    if (snowFrame !== 0) {
      window.cancelAnimationFrame(snowFrame);
      snowFrame = 0;
    }
    if (context) {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  const createSpark = (x, y, spread = 0) => {
    const particle = document.createElement("span");
    const angle = Math.random() * Math.PI * 2;
    const distance = spread * (0.45 + Math.random() * 0.75);
    particle.className = "spark-particle";
    particle.textContent = "✦";
    particle.style.setProperty(
      "--spark-color",
      sparkLayer.childElementCount % 2 === 0 ? "#C59F59" : "#163622",
    );
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.setProperty("--spark-x", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--spark-y", `${Math.sin(angle) * distance}px`);
    particle.style.setProperty("--spark-size", `${8 + Math.random() * 10}px`);
    particle.addEventListener("animationend", () => particle.remove(), { once: true });
    sparkLayer.append(particle);
  };

  const sparkleAt = (x, y, count = 1) => {
    if (!atmosphereEnabled || reducedMotion.matches) {
      return;
    }
    for (let index = 0; index < count; index += 1) {
      createSpark(x, y, count > 1 ? 34 : 8);
    }
  };

  const getCardDetails = (card) => {
    const image = card.querySelector("img");
    const title = card.querySelector("h3");
    const price = card.querySelector(".product-card__price");
    const description = card.querySelector(".product-card__content > p:not(.product-card__price)");
    return { image, title, price, description };
  };

  const showCard = (index) => {
    activeCardIndex = (index + cards.length) % cards.length;
    const { image, title, price, description } = getCardDetails(cards[activeCardIndex]);
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxTitle.textContent = title.textContent.trim();
    lightboxPrice.textContent = price.textContent.trim();
    lightboxDescription.textContent = description ? description.textContent.trim() : "";
    lightboxDescription.hidden = !description || !description.textContent.trim();
  };

  const openLightbox = (index, trigger) => {
    previousFocus = trigger;
    showCard(index);
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    lightboxIsOpen = true;
    window.requestAnimationFrame(() => {
      lightbox.classList.add("is-open");
      closeButton.focus();
    });
  };

  const closeLightbox = () => {
    if (!lightboxIsOpen) {
      return;
    }
    lightboxIsOpen = false;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    window.setTimeout(() => {
      if (!lightboxIsOpen) lightbox.hidden = true;
    }, 230);
    if (previousFocus instanceof HTMLElement) {
      previousFocus.focus();
    }
  };

  const moveLightbox = (step) => {
    showCard(activeCardIndex + step);
  };

  const createProductCard = (product, index) => {
    const card = document.createElement("article");
    const image = document.createElement("img");
    const content = document.createElement("div");
    const title = document.createElement("h3");
    const price = document.createElement("p");

    card.className = "product-card";
    image.alt = product.title;
    image.loading = index < 4 ? "eager" : "lazy";
    image.decoding = "async";
    image.addEventListener("load", () => {
      image.width = image.naturalWidth;
      image.height = image.naturalHeight;
    }, { once: true });
    image.src = product.image;
    if (index === 0) image.setAttribute("fetchpriority", "high");
    content.className = "product-card__content";
    title.textContent = product.title;
    price.className = "product-card__price";
    price.textContent = product.price;
    content.append(title);
    if (product.description) {
      const description = document.createElement("p");
      description.textContent = product.description;
      content.append(description);
    }
    content.append(price);
    card.append(image, content);
    return card;
  };

  const loadCatalog = async () => {
    if (window.location.protocol === "file:") {
      console.info("Using embedded catalog for file:// preview; CMS data loads over HTTP.");
      return;
    }

    const response = await fetch("content/catalog.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Catalog request failed with status ${response.status}.`);
    }
    const catalog = await response.json();
    if (!catalog || !Array.isArray(catalog.products)) {
      throw new Error("Catalog data must contain a products list.");
    }

    const products = catalog.products.map((product, index) => {
      const image = product?.image;
      const title = product?.title;
      const price = product?.price;
      const description = product?.description;
      const validImage = typeof image === "string"
        && image.startsWith("assets/images/")
        && !image.includes("\\")
        && !image.split("/").includes("..");

      if (!validImage || typeof title !== "string" || !title.trim()
        || typeof price !== "string" || !price.trim()
        || (description !== undefined && typeof description !== "string")) {
        throw new Error(`Catalog item ${index + 1} has invalid fields.`);
      }

      return { image, title: title.trim(), price, description: description?.trim() || "" };
    });

    grid.replaceChildren(...products.map(createProductCard));
  };

  const initializeCards = () => {
    cards = Array.from(grid.querySelectorAll(".product-card"));
    if (cards.length === 0) {
      console.error("The catalog has no product cards to display.");
      return;
    }

    cards.forEach((card, index) => {
      const { title } = getCardDetails(card);
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-haspopup", "dialog");
      card.setAttribute("aria-label", `Переглянути десерт: ${title.textContent.trim()}`);
      card.style.setProperty("--reveal-delay", `${(index % 4) * 65}ms`);

      if (toggle) {
        let lastSparkAt = 0;
        card.addEventListener("pointermove", (event) => {
          if (event.pointerType !== "mouse" || Date.now() - lastSparkAt < 130) {
            return;
          }
          lastSparkAt = Date.now();
          sparkleAt(event.clientX, event.clientY);
        });
      }

      card.addEventListener("click", (event) => {
        const bounds = card.getBoundingClientRect();
        const x = event.clientX || bounds.left + bounds.width / 2;
        const y = event.clientY || bounds.top + bounds.height / 2;
        sparkleAt(x, y, 7);
        openLightbox(index, card);
      });

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(index, card);
        }
      });
    });

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox || event.target.closest("[data-lightbox-close]")) {
        closeLightbox();
      }
    });
    previousButton.addEventListener("click", () => moveLightbox(-1));
    nextButton.addEventListener("click", () => moveLightbox(1));

    document.addEventListener("keydown", (event) => {
      if (!lightboxIsOpen) {
        return;
      }
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        moveLightbox(-1);
      } else if (event.key === "ArrowRight") {
        moveLightbox(1);
      } else if (event.key === "Tab") {
        const controls = [closeButton, previousButton, nextButton];
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    toggle?.addEventListener("change", () => setAtmosphere(toggle.checked, true));
    window.addEventListener("resize", () => {
      if (toggle) {
        resizeSnow();
        makeDecorations();
        makeCatalogOrnaments();
      }
    }, { passive: true });
    if (toggle) {
      window.addEventListener("pointermove", handleCatalogPointerMove, { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stopSnow();
        } else {
          startSnow();
        }
      });
    }
    reducedMotion.addEventListener?.("change", () => {
      if (reducedMotion.matches) {
        stopSnow();
        resetOrnamentParallax();
      } else {
        startSnow();
      }
    });

    if ("IntersectionObserver" in window && !reducedMotion.matches) {
      const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("is-pending");
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px 60px 0px", threshold: 0.06 });
      cards.forEach((card) => {
        card.classList.add("is-pending");
        observer.observe(card);
      });
    } else {
      cards.forEach((card) => card.classList.add("is-visible"));
    }
  };

  if (toggle) toggle.checked = atmosphereEnabled;
  document.body.classList.toggle("festive-mode", atmosphereEnabled);
  if (toggle) {
    resizeSnow();
    startSnow();
  }

  const initializeCatalog = async () => {
    try {
      await loadCatalog();
    } catch (error) {
      console.error("Could not load editable catalog data; keeping the embedded catalog.", error);
    }
    initializeCards();
    if (toggle) {
      makeDecorations();
      makeCatalogOrnaments();
    }
  };

  initializeCatalog();
})();
