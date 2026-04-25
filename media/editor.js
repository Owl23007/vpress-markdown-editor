(function () {
  const vscode = acquireVsCodeApi();
  const config = window.__VPRESS_MARKDOWN_EDITOR__ || {};
  let vditor;
  let applyingRemoteUpdate = false;
  let pendingTimer;

  function postUpdate(value) {
    window.clearTimeout(pendingTimer);
    pendingTimer = window.setTimeout(() => {
      vscode.postMessage({
        type: "update",
        text: value
      });
    }, 300);
  }

  function createEditor(value) {
    vditor = new Vditor("editor", {
      mode: config.mode || "wysiwyg",
      theme: "dark",
      icon: "ant",
      value,
      cdn: config.cdn,
      _lutePath: config.lutePath,
      i18n: window.VditorI18n,
      cache: {
        enable: false
      },
      height: "100vh",
      input(nextValue) {
        if (!applyingRemoteUpdate) {
          postUpdate(nextValue);
        }
      },
      preview: {
        markdown: {
          mark: true
        }
      }
    });
  }

  window.addEventListener("message", (event) => {
    const message = event.data;

    if (message.type !== "setText" || typeof message.text !== "string") {
      return;
    }

    if (!vditor) {
      createEditor(message.text);
      return;
    }

    const currentValue = vditor.getValue();
    if (currentValue === message.text) {
      return;
    }

    applyingRemoteUpdate = true;
    vditor.setValue(message.text);
    applyingRemoteUpdate = false;
  });

  vscode.postMessage({
    type: "ready"
  });
})();
