(function () {
  function observeMode(vditor, onModeChanged, onBeforeModeChanged) {
    let currentMode = vditor.getCurrentMode();
    onModeChanged(currentMode);

    window.setInterval(() => {
      if (!vditor || typeof vditor.getCurrentMode !== "function") {
        return;
      }

      const nextMode = vditor.getCurrentMode();
      if (nextMode === currentMode) {
        return;
      }

      currentMode = nextMode;
      onBeforeModeChanged();
      onModeChanged(nextMode);
    }, 500);
  }

  window.VpressModeState = {
    observe: observeMode
  };
})();
