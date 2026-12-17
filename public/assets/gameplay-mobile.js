/* EMMO Game Session: consistent fullscreen, landscape request and safe fallback. */
(() => {
  "use strict";
  const mobile = () => window.matchMedia?.("(pointer: coarse)").matches || window.innerWidth < 820;
  const active = target => !!target && (document.fullscreenElement === target || target.classList.contains("emmo-game-fallback-fullscreen"));
  async function enter(target, landscape = true) {
    if (!target) return false;
    target.classList.add("emmo-game-session");
    let entered = false;
    if (!document.fullscreenElement && target.requestFullscreen) {
      try { await target.requestFullscreen({ navigationUI: "hide" }); entered = document.fullscreenElement === target; }
      catch (_) { entered = false; }
    } else if (document.fullscreenElement === target) entered = true;
    if (!entered) target.classList.add("emmo-game-fallback-fullscreen");
    if (landscape && mobile() && screen.orientation?.lock) {
      try { await screen.orientation.lock("landscape"); } catch (_) { /* Browser or install mode may disallow locking. */ }
    }
    target.classList.add("emmo-game-fullscreen-active");
    window.dispatchEvent(new Event("resize"));
    return true;
  }
  async function exit(target) {
    if (!target) return false;
    target.classList.remove("emmo-game-fallback-fullscreen", "emmo-game-fullscreen-active", "emmo-game-session");
    try { screen.orientation?.unlock?.(); } catch (_) {}
    if (document.fullscreenElement === target && document.exitFullscreen) {
      try { await document.exitFullscreen(); } catch (_) {}
    }
    window.dispatchEvent(new Event("resize"));
    return true;
  }
  async function toggle(target, landscape = true) {
    return active(target) ? exit(target) : enter(target, landscape);
  }
  document.addEventListener("fullscreenchange", () => {
    document.querySelectorAll(".emmo-game-session").forEach(node => {
      if (document.fullscreenElement === node) node.classList.add("emmo-game-fullscreen-active");
      else if (!node.classList.contains("emmo-game-fallback-fullscreen")) node.classList.remove("emmo-game-fullscreen-active");
    });
    window.dispatchEvent(new Event("resize"));
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) document.querySelectorAll("[data-game-held=true]").forEach(node => node.dispatchEvent(new Event("pointercancel")));
  });
  window.addEventListener("orientationchange", () => window.dispatchEvent(new Event("resize")));
  window.EMMO_GAMEPLAY = Object.freeze({ enter, exit, toggle, isActive: active, isMobile: mobile, version: "1.0.0" });
})();
