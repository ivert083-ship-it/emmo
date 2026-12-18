/* Real Guriya 3D outfit gallery.
   These are real CC0 GLB model assets from Mint. Each supplied model is a
   static, fully clothed figure; this gallery does not fake rigged try-on. */
(() => {
  "use strict";

  const MODELS = {
    pakistani: {
      title: "Pakistani Shalwar Kameez",
      description: "Burgundy kameez, matching trousers aur cream dupatta.",
      facts: "1.4 MB · 19,636 triangles · CC0 1.0 · Static",
      source: "https://mint.gg/free-3d-models/pakistani-woman-in-shalwar-kameez",
      src: "https://cdn.mint.gg/owned-artifacts/4f023028fd1ff0acc6d0ca85ce2055dd652da29319b2425e6f7f0f01ed8f4edd",
      alt: "Realistic Pakistani woman wearing burgundy shalwar kameez with cream dupatta"
    },
    teal: {
      title: "Teal Salwar Kameez",
      description: "Teal suit, gold neckline aur pale blue dupatta.",
      facts: "1.6 MB · 19,320 triangles · CC0 1.0 · Static",
      source: "https://mint.gg/free-3d-models/womens-salwar-kameez",
      src: "https://cdn.mint.gg/owned-artifacts/9bdaace0375da6cd4414280316fad42e66b739cdda1024ac5d5bbdcbb4651439",
      alt: "Realistic teal women's salwar kameez with gold embroidery and dupatta"
    },
    bridal: {
      title: "Bridal Red Lehenga",
      description: "Red lehenga, gold embroidered borders aur bridal dupatta.",
      facts: "2.5 MB · 19,234 triangles · CC0 1.0 · Static",
      source: "https://mint.gg/free-3d-models/indian-bride-in-red-lehenga",
      src: "https://cdn.mint.gg/owned-artifacts/417a12226aa78dd6e44c240ad89f2a18b129c15eb709b1f5c76ce6a85030e2c3",
      alt: "Realistic bride in a deep red lehenga with gold embroidery"
    },
    embroidered: {
      title: "Embroidered Dress",
      description: "Dark floor-length dress, white scarf aur red embroidery.",
      facts: "1.3 MB · 19,430 triangles · CC0 1.0 · Static",
      source: "https://mint.gg/free-3d-models/palestinian-woman-in-embroidered-dress",
      src: "https://cdn.mint.gg/owned-artifacts/d83a0ca505953378cf51410cfe96836ba89bacfdbf0b28a88a7d33ab1995a216",
      alt: "Realistic woman wearing a dark embroidered dress and white headscarf"
    },
    abaya: {
      title: "Black Abaya",
      description: "Black abaya, gold embroidered cuffs aur matching hijab.",
      facts: "1.2 MB · 19,650 triangles · CC0 1.0 · Static",
      source: "https://mint.gg/free-3d-models/arab-woman-in-abaya",
      src: "https://cdn.mint.gg/owned-artifacts/5b55e5e388b7e5b755f656a861e523b893d274d20009e45700fb92cfe007f0d8",
      alt: "Realistic woman wearing black abaya with gold embroidered cuffs and matching hijab"
    }
  };

  const MODEL_CACHE = "emmo-guriya-models-v1";
  const state = { viewerPromise: null, currentId: "pakistani", loadedSrc: "", generation: 0, timeout: 0, objectUrls: Object.create(null), prefetch: Object.create(null) };
  const offlineModelKey = id => new Request(new URL("/offline-models/guriya-" + id + ".glb", location.origin).href);
  async function fetchModelUrl(id) {
    if (state.objectUrls[id]) return state.objectUrls[id];
    if (state.prefetch[id]) return state.prefetch[id];
    const model = MODELS[id];
    if (!model) throw new Error("Unknown Guriya outfit.");
    state.prefetch[id] = (async () => {
      try {
        if ("caches" in window) {
          const cache = await caches.open(MODEL_CACHE);
          const cached = await cache.match(offlineModelKey(id));
          if (cached) {
            const url = URL.createObjectURL(await cached.blob());
            state.objectUrls[id] = url;
            return url;
          }
        }
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 18000);
        let response;
        try {
          response = await fetch(model.src, { mode: "cors", credentials: "omit", cache: "force-cache", signal: controller.signal });
        } finally {
          window.clearTimeout(timeout);
        }
        if (!response.ok || response.type === "opaque") throw new Error("Model CDN response was not readable.");
        if ("caches" in window) {
          try {
            const cache = await caches.open(MODEL_CACHE);
            await cache.put(offlineModelKey(id), response.clone());
          } catch (cacheError) {
            console.warn("Guriya model could not be stored for offline use:", cacheError);
          }
        }
        const url = URL.createObjectURL(await response.blob());
        state.objectUrls[id] = url;
        return url;
      } catch (error) {
        if (error?.name === "AbortError") throw new Error("Model download timed out. Retry on a faster connection.");
        throw error;
      } finally {
        delete state.prefetch[id];
      }
    })();
    return state.prefetch[id];
  }
  function warmPrimaryModel() {
    ensureViewer().catch(error => console.warn("3D viewer warm-up will retry when Guriya opens:", error));
    fetchModelUrl("pakistani").then(() => {
      const status = $("guriyaLookStatus");
      if (status && !state.loadedSrc) status.textContent = "First 3D outfit cached on this device — Guriya opens faster next time.";
    }).catch(error => console.warn("Primary Guriya model warm-up skipped:", error));
  }
  const $ = id => document.getElementById(id);

  function setStatus(message, kind = "info") {
    const node = $("guriyaLookStatus");
    if (!node) return;
    node.textContent = message;
    node.dataset.state = kind;
  }

  function setPoster(message) {
    const poster = $("guriyaLookPoster");
    if (poster) {
      poster.textContent = message;
      poster.style.display = "grid";
    }
  }

  function injectViewer(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = url;
      script.crossOrigin = "anonymous";
      const timer = window.setTimeout(() => {
        script.remove();
        reject(new Error("3D viewer CDN timeout"));
      }, 15000);
      script.onload = () => {
        window.clearTimeout(timer);
        resolve();
      };
      script.onerror = () => {
        window.clearTimeout(timer);
        script.remove();
        reject(new Error("3D viewer CDN could not load"));
      };
      document.head.appendChild(script);
    });
  }

  async function ensureViewer() {
    if (customElements.get("model-viewer")) return;
    if (!state.viewerPromise) {
      state.viewerPromise = (async () => {
        try {
          await injectViewer("https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js");
        } catch (primaryError) {
          console.warn("Primary model-viewer CDN failed; trying fallback.", primaryError);
          await injectViewer("https://unpkg.com/@google/model-viewer@4.4.0/dist/model-viewer.min.js");
        }
        await customElements.whenDefined("model-viewer");
      })().catch(error => {
        state.viewerPromise = null;
        throw error;
      });
    }
    await state.viewerPromise;
  }

  function selectButton(id) {
    document.querySelectorAll("[data-guriya-look]").forEach(button => {
      const active = button.dataset.guriyaLook === id;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  window.loadGuriyaLook = async function (id = state.currentId, force = false) {
    const model = MODELS[id];
    const viewer = $("guriyaLookViewer");
    if (!model || !viewer) return;

    state.currentId = id;
    const generation = ++state.generation;
    selectButton(id);
    const title = $("guriyaLookTitle");
    const facts = $("guriyaLookFacts");
    const source = $("guriyaLookSource");
    if (title) title.textContent = model.title;
    if (facts) facts.textContent = model.facts;
    if (source) {
      source.href = model.source;
      source.textContent = "Model source & licence ↗";
    }

    if (!force && state.loadedSrc === model.src && viewer.model) {
      setStatus("3D model ready — drag karke rotate karo.", "success");
      return;
    }

    setPoster("3D outfit load ho raha hai…");
    setStatus("3D model load ho raha hai…", "info");

    try {
      await ensureViewer();
      if (generation !== state.generation) return;
      let modelUrl;
      try {
        modelUrl = await fetchModelUrl(id);
      } catch (cacheError) {
        console.warn("Using direct model URL fallback:", cacheError);
        modelUrl = model.src;
      }
      if (generation !== state.generation) return;

      window.clearTimeout(state.timeout);
      const onLoad = () => {
        if (generation !== state.generation) return;
        window.clearTimeout(state.timeout);
        state.loadedSrc = model.src;
        const poster = $("guriyaLookPoster");
        if (poster) poster.style.display = "none";
        setStatus("Ready — model ko drag ya pinch karke dekho.", "success");
      };
      const onError = () => {
        if (generation !== state.generation) return;
        window.clearTimeout(state.timeout);
        state.loadedSrc = "";
        setPoster("Model network se load nahi hua. Neeche source link se asli model khol sakti ho.");
        setStatus("3D file load nahi hui. Internet/CDN connection check karo ya Retry dabao.", "error");
      };

      viewer.addEventListener("load", onLoad, { once: true });
      viewer.addEventListener("error", onError, { once: true });
      viewer.alt = model.alt;
      viewer.removeAttribute("src");
      viewer.dataset.loadedLook = "";
      viewer.src = modelUrl;
      viewer.dataset.loadedLook = id;

      state.timeout = window.setTimeout(() => {
        if (generation !== state.generation || state.loadedSrc === model.src) return;
        setPoster("Model abhi load nahi hua. Retry karo ya source link kholo.");
        setStatus("3D model response late hai. Network/CDN check karo.", "warning");
      }, 35000);
    } catch (error) {
      console.error("Guriya 3D viewer error:", error);
      if (generation !== state.generation) return;
      setPoster("3D viewer connect nahi hua. Internet connection check karo.");
      setStatus("3D viewer CDN load nahi hui. Page refresh karke dobara try karo.", "error");
    }
  };

  window.loadGuriyaLookGallery = function () {
    const viewer = $("guriyaLookViewer");
    if (!viewer) return;
    if (!viewer.dataset.loadedLook || !viewer.model) {
      window.loadGuriyaLook(state.currentId || "pakistani");
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    warmPrimaryModel();
    document.querySelectorAll("[data-guriya-look]").forEach(button => {
      button.addEventListener("click", () => window.loadGuriyaLook(button.dataset.guriyaLook));
    });
    $("guriyaLookRetry")?.addEventListener("click", () => window.loadGuriyaLook(state.currentId, true));
  });
})();
