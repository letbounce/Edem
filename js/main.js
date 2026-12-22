(() => {
  const grid = document.querySelector(".catalog-grid");
  let cards = [];
  const toggle = document.getElementById("festive-toggle");
  const decor = document.getElementById("festive-decor");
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

  if (!grid || !toggle || !decor || !canvas || !sparkLayer || !lightbox) {
    console.error("The catalog or a required page control is missing.");
    return;
  }

  let savedPreference = null;
  try {
    savedPreference = window.localStorage.getItem("edem-festive-atmosphere");
  } catch (error) {
    console.warn("Could not read the festive atmosphere preference.", error);
  }

  let atmosphereEnabled = savedPreference === null ? true : savedPreference === "true";
  let snowFrame = 0;
  let activeCardIndex = 0;
  let previousFocus = null;
  let lightboxIsOpen = false;
  let snowflakes = [];
  let context = canvas.getContext("2d");
  const motifs = [
    '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M8 3.5 12 7l4-3.5M8 20.5 12 17l4 3.5M3.3 12l4-1M20.7 12l-4-1"/>',
    '<path d="m12 2 2.7 6.1 6.6.6-5 4.4 1.5 6.5-5.8-3.4-5.8 3.4 1.5-6.5-5-4.4 6.6-.6L12 2Z"/>',
    '<path d="M12 22c1-5 3-9 8-14M12 18c-2-2-4-3-7-3m10-2c-2-2-3-4-3-7m1 12c2-1 4-1 6 0M9 10C7 8 6 6 6 4"/>',
    '<path d="M12 22V8a5 5 0 1 1 5 5h-2"/>',
    '<path d="M12 7v14m-4-14h8l-1-4H9l-1 4Z"/><circle cx="12" cy="14" r="5"/>',
  ];

  const setAtmosphere = (enabled, persist = false) => {
    atmosphereEnabled = enabled;
    toggle.checked = enabled;
    document.body.classList.toggle("festive-off", !enabled);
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
      item.style.setProperty("--item-color", index % 2 === 0 ? "#D4AF37" : "#123524");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.innerHTML = motifs[index % motifs.length];
      item.append(svg);
      decor.append(item);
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
    snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: 0.8 + Math.random() * 1.8,
      speed: 0.25 + Math.random() * 0.65,
      drift: -0.2 + Math.random() * 0.4,
      opacity: 0.2 + Math.random() * 0.35,
    }));
  };

  const drawSnow = () => {
    if (!atmosphereEnabled || reducedMotion.matches || !context) {
      stopSnow();
      return;
    }
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    context.fillStyle = "#FFFFFF";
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
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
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

      let lastSparkAt = 0;
      card.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse" || Date.now() - lastSparkAt < 130) {
          return;
        }
        lastSparkAt = Date.now();
        sparkleAt(event.clientX, event.clientY);
      });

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

    toggle.addEventListener("change", () => setAtmosphere(toggle.checked, true));
    window.addEventListener("resize", () => {
      resizeSnow();
      makeDecorations();
    }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopSnow();
      } else {
        startSnow();
      }
    });
    reducedMotion.addEventListener?.("change", () => {
      if (reducedMotion.matches) stopSnow();
      else startSnow();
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

  toggle.checked = atmosphereEnabled;
  document.body.classList.toggle("festive-off", !atmosphereEnabled);
  resizeSnow();
  startSnow();

  const initializeCatalog = async () => {
    try {
      await loadCatalog();
    } catch (error) {
      console.error("Could not load editable catalog data; keeping the embedded catalog.", error);
    }
    initializeCards();
    makeDecorations();
  };

  initializeCatalog();
})();
