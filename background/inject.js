
md.inject = ({storage: {state}}) => async (id, documentId) => {

  var target = {tabId: id, ...(documentId ? {documentIds: [documentId]} : {})}

  var [result] = await chrome.scripting.executeScript({
    target,
    args: [{
      theme: state.theme,
      raw: state.raw,
      themes: state.themes,
      content: state.content,
      compiler: state.compiler,
      custom: state.custom,
      icon: state.settings.icon,
    }],
    func: (_args) => {
      if (window.args || !document.querySelector('pre')) {
        return false
      }
      args = _args
      return true
    },
    injectImmediately: true
  })

  if (!result?.result) {
    return
  }

  await chrome.scripting.insertCSS({
    target,
    files: [
      '/content/index.css',
      '/content/themes.css',
    ]
  })

  await chrome.scripting.executeScript({
    target,
    files: [
      '/vendor/mithril.min.js',
      state.content.syntax && ['/vendor/prism.min.js', '/vendor/prism-autoloader.min.js', '/content/prism.js'],
      state.content.emoji && '/content/emoji.js',
      state.content.mermaid && ['/vendor/mermaid.min.js', '/vendor/panzoom.min.js', '/content/mermaid.js'],
      state.content.mathjax && ['/content/mathjax.js', '/vendor/mathjax/tex-mml-chtml.js'],
      '/content/heiliao-images.js',
      '/content/index.js',
      '/content/scroll.js',
      state.content.autoreload && '/content/autoreload.js',
    ].filter(Boolean).flat(),
    injectImmediately: true
  })

}
