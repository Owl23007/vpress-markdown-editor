(function () {
  function markHtmlPreviews(root) {
    root
      .querySelectorAll(
        [
          '.vditor-ir__node[data-type="html-block"] > .vditor-ir__preview',
          '.vditor-wysiwyg__block[data-type="html-block"] > .vditor-wysiwyg__preview',
          '.vditor-preview .vditor-reset > div[data-type="html-block"]'
        ].join(",")
      )
      .forEach((element) => {
        element.classList.add("vpress-html-bfc");
      });
  }

  function observe(root) {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            markHtmlPreviews(node);
          }
        }
      }
    });

    observer.observe(root, {
      childList: true,
      subtree: true
    });
    markHtmlPreviews(root);
  }

  window.VpressHtmlLayout = {
    mark: markHtmlPreviews,
    observe
  };
})();
