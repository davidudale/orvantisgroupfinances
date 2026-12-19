import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { translator } from './translator.js'

export default function Copy({ children }) {
  const { t, i18n } = useTranslation()
  const language = i18n.language
  const ref = useRef(null)
  const [result, setResult] = useState(null)
  const local = language === 'en' || !children || i18n.exists(children)
  useEffect(() => {
    if (local || !window.Translator || !window.IntersectionObserver) return
    let cancelled = false
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || cancelled) return
      observer.disconnect()
      try {
        const model = await translator(language)
        if (!model || cancelled) return
        const text = await model.translate(children)
        if (!cancelled) setResult({ language, source: children, text })
      } catch { /* Keep English when this language pair is unavailable. */ }
    })
    observer.observe(ref.current)
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [children, language, local])
  if (local) return children ? t(children) : null
  const translated = result?.language === language && result.source === children
  return <span ref={ref} lang={translated ? undefined : 'en'}>{translated ? result.text : children}</span>
}
