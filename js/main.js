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
    catalogOrnaments.replaceChildren();
    const height = catalogOrnaments.clientHeight;
    const width = catalogOrnaments.clientWidth;
    const placements = [
      [3, 0.025], [92, 0.055], [25, 0.085], [73, 0.115], [98, 0.145], [8, 0.175],
      [52, 0.205], [88, 0.235], [14, 0.265], [95, 0.295], [67, 0.325], [4, 0.355],
      [31, 0.385], [82, 0.415], [97, 0.445], [19, 0.475], [57, 0.505], [5, 0.535],
      [87, 0.565], [38, 0.595], [96, 0.625], [12, 0.655], [72, 0.685], [2, 0.715],
      [48, 0.745], [91, 0.775], [21, 0.805], [99, 0.835], [64, 0.865], [7, 0.895],
      [84, 0.925], [33, 0.97],
    ];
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
