/* EMMO mobile touch layer — dependency-free progressive enhancement. */
(() => {
  "use strict";
  const root = document.documentElement;
  const coarse = window.matchMedia?.("(pointer: coarse)");
  const update = () => root.classList.toggle("emmo-coarse-pointer", !!coarse?.matches);
  update();
  coarse?.addEventListener?.("change", update);
  document.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse") return;
    const target = event.target.closest("button,a,[role=button],input,select,textarea,.doll-outfit-pick,.hd-game-tile,.relax-card");
    if (target) target.classList.add("emmo-touch-pressed");
  }, { passive: true });
  ["pointerup","pointercancel","pointerleave","lostpointercapture"].forEach(type => {
    document.addEventListener(type, event => {
      const target = event.target.closest?.(".emmo-touch-pressed");
      if (target) target.classList.remove("emmo-touch-pressed");
    }, { passive: true, capture: true });
  });
  document.addEventListener("visibilitychange", () => {
    document.querySelectorAll(".emmo-touch-pressed").forEach(node => node.classList.remove("emmo-touch-pressed"));
  });
  window.EMMO_MOBILE_TOUCH = { version: "1.0.0", coarsePointer: () => !!coarse?.matches };
})();
