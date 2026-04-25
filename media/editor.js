(function () {
  const vscode = acquireVsCodeApi();
  const config = window.__VPRESS_MARKDOWN_EDITOR__ || {};
  const model = window.VpressMarkdownModel;
  const imageLayer = window.VpressImageLayer.create({
    postMessage(message) {
      vscode.postMessage(message);
    }
  });
  const historyBridge = window.VpressHistoryBridge.create({
    getVditor() {
      return vditor;
    },
    postMessage(message) {
      vscode.postMessage(message);
    }
  });
  let vditor;
  let applyingRemoteUpdate = false;
  let pendingTimer;

  function normalize(value) {
    return model.normalizeResourceLinks(value, config.documentDir);
  }

  function getPreferredTheme() {
    const background = getComputedStyle(document.documentElement)
      .getPropertyValue("--vscode-editor-background")
      .trim();
    const match = background.match(/^#?([0-9a-f]{6})$/i);

    if (!match) {
      return "classic";
    }

    const value = match[1];
    const red = parseInt(value.slice(0, 2), 16);
    const green = parseInt(value.slice(2, 4), 16);
    const blue = parseInt(value.slice(4, 6), 16);
    const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;

    return luminance < 0.5 ? "dark" : "classic";
  }

  function readMarkdownValue() {
    if (!vditor) {
      return "";
    }

    const restoredImages = imageLayer.restoreImageSources();
    const value = vditor.getValue();
    imageLayer.restoreRenderedImageSources(restoredImages);

    return normalize(model.restoreMarkdownSource(value));
  }

  function postUpdate() {
    window.clearTimeout(pendingTimer);
    pendingTimer = window.setTimeout(() => {
      vscode.postMessage({
        type: "update",
        text: readMarkdownValue()
      });
    }, 300);
  }

  function repairEditorValue() {
    const rawValue = readMarkdownValue();
    const normalizedValue = normalize(rawValue);

    if (rawValue === normalizedValue) {
      return;
    }

    applyingRemoteUpdate = true;
    vditor.setValue(model.protectMarkdownSource(normalizedValue), false);
    applyingRemoteUpdate = false;
    imageLayer.rerenderImages();

    vscode.postMessage({
      type: "update",
      text: normalizedValue
    });
  }

  function observeSerializationBoundaries() {
    const restoreBeforeVditorReadsDom = (event) => {
      if (!(event.target instanceof Element) || !event.target.closest(".vditor-toolbar")) {
        return;
      }

      imageLayer.restoreImageSources();
      imageLayer.rerenderImages();
    };

    document.addEventListener("pointerdown", restoreBeforeVditorReadsDom, true);
    document.addEventListener("mousedown", restoreBeforeVditorReadsDom, true);
    document.addEventListener("click", restoreBeforeVditorReadsDom, true);
    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey) {
        imageLayer.restoreImageSources();
        imageLayer.rerenderImages();
      }
    }, true);
  }

  function createEditor(value) {
    const normalizedValue = normalize(value);
    const protectedValue = model.protectMarkdownSource(normalizedValue);

    vditor = new Vditor("editor", {
      mode: config.mode || "wysiwyg",
      theme: getPreferredTheme(),
      icon: "ant",
      value: protectedValue,
      cdn: config.cdn,
      _lutePath: config.lutePath,
      i18n: window.VditorI18n,
      cache: {
        enable: false
      },
      height: "100vh",
      input() {
        if (!applyingRemoteUpdate) {
          postUpdate();
        }
      },
      preview: {
        markdown: {
          mark: true
        }
      }
    });

    imageLayer.observe(document.getElementById("editor"));
    window.VpressHtmlLayout.observe(document.getElementById("editor"));
    historyBridge.install();
    observeSerializationBoundaries();
    window.VpressModeState.observe(
      vditor,
      (mode) => vscode.postMessage({ type: "modeChanged", mode }),
      repairEditorValue
    );

    if (normalizedValue !== value) {
      vscode.postMessage({
        type: "update",
        text: normalizedValue
      });
    }
  }

  window.addEventListener("message", (event) => {
    const message = event.data;

    if (message.type === "resolvedImage") {
      imageLayer.handleResolvedImage(message);
      return;
    }

    if (message.type !== "setText" || typeof message.text !== "string") {
      return;
    }

    if (!vditor) {
      createEditor(message.text);
      return;
    }

    const normalizedMessageText = normalize(message.text);
    const protectedText = model.protectMarkdownSource(normalizedMessageText);
    const currentValue = readMarkdownValue();
    if (currentValue === normalizedMessageText) {
      return;
    }

    applyingRemoteUpdate = true;
    vditor.setValue(protectedText);
    historyBridge.disableVditorUndoStack();
    historyBridge.installToolbarButtons();
    applyingRemoteUpdate = false;
  });

  vscode.postMessage({
    type: "ready"
  });
})();
