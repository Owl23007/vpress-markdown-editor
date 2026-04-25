(function () {
  function createHistoryBridge({ getVditor, postMessage }) {
    let toolbarObserver;

    function requestUndo() {
      postMessage({ type: "undo" });
    }

    function requestRedo() {
      postMessage({ type: "redo" });
    }

    function installKeyboardBridge() {
      document.addEventListener("keydown", (event) => {
        const isUndo = (event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z";
        const isRedo = ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") ||
          ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "z");

        if (!isUndo && !isRedo) {
          return;
        }

        event.preventDefault();
        event.stopImmediatePropagation();

        if (isUndo) {
          requestUndo();
        } else {
          requestRedo();
        }
      }, true);
    }

    function disableVditorUndoStack() {
      const vditor = getVditor();

      if (!vditor || !vditor.undo || vditor.__vpressNativeHistory) {
        return;
      }

      vditor.__vpressNativeHistory = true;
      vditor.clearStack?.();
      vditor.undo.addToUndoStack = function () { };
      vditor.undo.recordFirstPosition = function () { };
      vditor.undo.undo = function () {
        requestUndo();
      };
      vditor.undo.redo = function () {
        requestRedo();
      };
      vditor.undo.resetIcon = function () { };
    }

    function installToolbarButtons() {
      const toolbar = document.querySelector(".vditor-toolbar");
      if (!toolbar) {
        return;
      }

      installCustomHistoryButtons(toolbar);
      observeToolbar(toolbar);
    }

    function observeToolbar(toolbar) {
      if (toolbarObserver) {
        return;
      }

      toolbarObserver = new MutationObserver(() => {
        window.requestAnimationFrame(() => {
          const currentToolbar = document.querySelector(".vditor-toolbar");
          if (!currentToolbar) {
            return;
          }

          installCustomHistoryButtons(currentToolbar);
        });
      });
      toolbarObserver.observe(toolbar, {
        childList: true
      });
    }

    function installCustomHistoryButtons(toolbar) {
      const historyItems = getNativeHistoryItems(toolbar);
      if (!historyItems.length) {
        return;
      }

      const anchor = historyItems[0];
      const group = getOrCreateCustomHistoryGroup(toolbar);

      historyItems.forEach((item) => item.classList.add("vpress-hidden-vditor-history"));
      anchor.insertAdjacentElement("beforebegin", group);
    }

    function getNativeHistoryItems(toolbar) {
      return Array.from(toolbar.querySelectorAll(":scope > .vditor-toolbar__item")).filter((item) => {
        if (item.classList.contains("vpress-history-inline")) {
          return false;
        }

        const button = item.querySelector(".vditor-tooltipped");
        if (!button) {
          return false;
        }

        const icon = button.querySelector("use");
        const href = icon?.getAttribute("href") || icon?.getAttribute("xlink:href") || "";
        const label = button.getAttribute("aria-label") || "";

        return href.includes("undo") || href.includes("redo") || /undo|redo|撤销|重做/i.test(label);
      });
    }

    function getOrCreateCustomHistoryGroup(toolbar) {
      const existingGroups = Array.from(toolbar.querySelectorAll(":scope > .vpress-history-inline"));
      const group = existingGroups.shift() || createCustomHistoryGroup();

      existingGroups.forEach((item) => item.remove());
      group.classList.remove("vpress-hidden-vditor-history");
      group.classList.remove("vditor-toolbar__item--disabled");
      group.querySelectorAll("button").forEach((button) => {
        button.classList.remove("vditor-menu--disabled");
        button.removeAttribute("disabled");
      });
      return group;
    }

    function createCustomHistoryGroup() {
      const group = document.createElement("div");
      group.className = "vditor-toolbar__item vpress-history-inline";
      group.appendChild(createButton("撤销", "undo", requestUndo));
      group.appendChild(createButton("重做", "redo", requestRedo));
      return group;
    }

    function createButton(label, iconName, onClick) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "vpress-history__button vditor-tooltipped vditor-tooltipped__s";
      button.setAttribute("aria-label", label);
      button.innerHTML = `<svg aria-hidden="true"><use href="#vditor-icon-${iconName}"></use></svg>`;

      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
      }, true);

      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClick();
      }, true);

      return button;
    }

    function install() {
      installKeyboardBridge();
      disableVditorUndoStack();
      installToolbarButtons();
    }

    return {
      disableVditorUndoStack,
      installToolbarButtons,
      install
    };
  }

  window.VpressHistoryBridge = {
    create: createHistoryBridge
  };
})();
