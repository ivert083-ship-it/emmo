/* EMMO Guriya shared 3D beauty state bridge.
 * Same-origin localStorage is the source of truth across Guriya Ghar and HD Beauty Studio.
 * This module synchronizes data only; it does not claim unsupported GLB face geometry is paintable.
 */
(() => {
  "use strict";
  const MODEL_KEY = "emmo_guriya_active_model_v1";
  const MAKEUP_KEY = "emmo_guriya_makeup_state_v1";
  const VERSION = 1;
  const clone = value => JSON.parse(JSON.stringify(value));
  const safeObject = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
  function read(key, fallback) {
    try { return safeObject(JSON.parse(localStorage.getItem(key) || "null")); }
    catch (_) { return fallback; }
  }
  function write(key, value, type) {
    const payload = Object.assign({ version: VERSION, updatedAt: Date.now() }, safeObject(value));
    try {
      localStorage.setItem(key, JSON.stringify(payload));
      window.dispatchEvent(new CustomEvent(type, { detail: clone(payload) }));
      return true;
    } catch (error) {
      console.warn("Guriya shared state could not be saved:", error);
      return false;
    }
  }
  const api = {
    modelKey: MODEL_KEY,
    makeupKey: MAKEUP_KEY,
    getModel() { return read(MODEL_KEY, {}); },
    setModel(model) {
      if (!model || typeof model.id !== "string" || !model.id) return false;
      return write(MODEL_KEY, { id: model.id, src: String(model.src || ""), title: String(model.title || model.id) }, "emmo:guriya-model");
    },
    getMakeup() { return read(MAKEUP_KEY, {}); },
    setMakeup(state) { return write(MAKEUP_KEY, { state: clone(safeObject(state)) }, "emmo:guriya-makeup"); },
    subscribeModel(callback) {
      const handler = event => callback(event.detail || api.getModel());
      window.addEventListener("emmo:guriya-model", handler);
      window.addEventListener("storage", event => { if (event.key === MODEL_KEY) callback(api.getModel()); });
      return () => window.removeEventListener("emmo:guriya-model", handler);
    },
    subscribeMakeup(callback) {
      const handler = event => callback(event.detail || api.getMakeup());
      window.addEventListener("emmo:guriya-makeup", handler);
      window.addEventListener("storage", event => { if (event.key === MAKEUP_KEY) callback(api.getMakeup()); });
      return () => window.removeEventListener("emmo:guriya-makeup", handler);
    }
  };
  window.EMMO_GURIYA_BEAUTY = api;
})();