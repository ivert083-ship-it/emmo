/* Lightweight entry point. Three.js and the rigged avatar are imported only
   after the user opens the rigged wardrobe panel. */
(() => {
  "use strict";
  let wardrobeModule = null;

  const showPanel = () => {
    const panel = document.getElementById("guriyaRiggedWardrobePanel");
    const gallery = document.getElementById("guriyaReferenceGallery");
    const library = document.getElementById("guriyaOptionalModelLibrary");
    if (panel) panel.hidden = false;
    if (gallery) gallery.hidden = true;
    if (library) library.hidden = true;
    return panel;
  };

  const hidePanel = () => {
    window.setGuriya3DWardrobeVisible?.(false);
    const panel = document.getElementById("guriyaRiggedWardrobePanel");
    const gallery = document.getElementById("guriyaReferenceGallery");
    const library = document.getElementById("guriyaOptionalModelLibrary");
    if (panel) panel.hidden = true;
    if (gallery) gallery.hidden = false;
    if (library) library.hidden = false;
  };

  window.openGuriyaRiggedWardrobe = async () => {
    const panel = showPanel();
    if (!panel) return;
    const status = document.getElementById("guriya3DWardrobeStatus");
    if (status && !window.loadGuriya3DWardrobe) {
      status.dataset.state = "loading";
      status.textContent = "Loading the rigged 3D wardrobe…";
    }
    try {
      if (!wardrobeModule) wardrobeModule = import("/assets/guriya-3d-wardrobe.js");
      await wardrobeModule;
      if (panel.hidden) return;
      // The imported runtime replaces this launcher with its full open function.
      const runtimeOpen = window.openGuriyaRiggedWardrobe;
      if (typeof runtimeOpen !== "function" || runtimeOpen === window.__guriyaWardrobeLauncher) {
        throw new Error("Rigged wardrobe runtime did not initialise.");
      }
      runtimeOpen();
    } catch (error) {
      wardrobeModule = null;
      if (status) {
        status.dataset.state = "error";
        status.textContent = "Could not load the 3D wardrobe: " + (error?.message || String(error)) + ". Check your internet connection and try again.";
      }
    }
  };

  window.closeGuriyaRiggedWardrobe = hidePanel;
  window.__guriyaWardrobeLauncher = window.openGuriyaRiggedWardrobe;
})();
