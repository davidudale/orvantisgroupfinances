// Only public editorial copy goes through the browser's on-device translator.
let session
export function translator(language, retry = false) {
  if (session?.language !== language || (retry && session.failed)) {
    session?.ready.then(model => model?.destroy())
    const options = { sourceLanguage: 'en', targetLanguage: language }
    const current = { language, failed: false }
    current.ready = (async () => {
      try {
        return await window.Translator.create(options)
      } catch {
        current.failed = true
        return null
      }
    })()
    session = current
  }
  return session.ready
}

