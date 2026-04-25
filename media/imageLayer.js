(function () {
  function createImageLayer({ postMessage }) {
    let imageRequestId = 0;
    const pendingImages = new Map();

    function shouldResolveImage(src) {
      return src && !/^(?:https?:|data:|vscode-webview-resource:|file\+\.vscode-resource)/i.test(src);
    }

    function restoreImageSources() {
      const restoredImages = [];

      document.querySelectorAll("img[data-vpress-original-src]").forEach((img) => {
        const currentSrc = img.getAttribute("src");
        const originalSrc = img.dataset.vpressOriginalSrc;

        if (!originalSrc || currentSrc === originalSrc) {
          return;
        }

        restoredImages.push({
          img,
          src: currentSrc
        });
        img.setAttribute("src", originalSrc);
        delete img.dataset.vpressResolving;
      });

      return restoredImages;
    }

    function restoreRenderedImageSources(restoredImages) {
      for (const item of restoredImages) {
        if (item.src) {
          item.img.setAttribute("src", item.src);
        }
      }
    }

    function resolveImage(img) {
      const src = img.getAttribute("src");

      if (!shouldResolveImage(src) || img.dataset.vpressResolving === "true") {
        return;
      }

      const requestId = String(++imageRequestId);
      img.dataset.vpressResolving = "true";
      pendingImages.set(requestId, img);
      postMessage({
        type: "resolveImage",
        requestId,
        src
      });
    }

    function resolveImages(root) {
      root.querySelectorAll("img").forEach(resolveImage);
    }

    function rerenderImages() {
      window.setTimeout(() => {
        resolveImages(document);
      }, 0);
    }

    function observe(root) {
      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType !== Node.ELEMENT_NODE) {
              continue;
            }

            if (node.tagName === "IMG") {
              resolveImage(node);
            } else {
              resolveImages(node);
            }
          }
        }
      });

      observer.observe(root, {
        childList: true,
        subtree: true
      });
      resolveImages(document);
    }

    function handleResolvedImage(message) {
      const img = pendingImages.get(message.requestId);
      pendingImages.delete(message.requestId);

      if (img && message.resolvedSrc) {
        img.src = message.resolvedSrc;
        img.dataset.vpressOriginalSrc = message.src;
      }
    }

    return {
      handleResolvedImage,
      observe,
      rerenderImages,
      restoreImageSources,
      restoreRenderedImageSources
    };
  }

  window.VpressImageLayer = {
    create: createImageLayer
  };
})();
