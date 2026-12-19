import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { translator } from './translator.js'
import messages from './messages.json'

// Column order in messages.json, after the English key.
export const languages = {
  en: 'English', zh: '普通话（简体）', ms: 'Bahasa Melayu (Malaysia)',
  id: 'Bahasa Indonesia', th: 'ไทย', vi: 'Tiếng Việt', yue: '廣東話',
  pt: 'Português', es: 'Español', fr: 'Français', ja: '日本語', ko: '한국어',
}

export const tags = { zh: 'zh-Hans', ms: 'ms-MY', yue: 'yue-Hant' }
const codes = Object.keys(languages)
const resources = Object.fromEntries(codes.map((code, index) => [code, {
  translation: Object.fromEntries(Object.entries(messages).map(([key, row]) =>
    [key, index ? row[index - 1] : key])),
}]))

const storageKey = 'orvantis-language'
function preferredLanguage() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (codes.includes(saved)) return saved
  } catch { /* Storage may be disabled. */ }
  for (const tag of navigator.languages || [navigator.language]) {
    if (/^zh-(?:Hant-)?(?:HK|MO)\b/i.test(tag)) return 'yue'
    const code = tag.toLowerCase().split('-')[0]
    if (codes.includes(code)) return code
  }
  return 'en'
}

i18n.on('languageChanged', code => {
  document.documentElement.lang = tags[code] || code
})
i18n.use(initReactI18next).init({
  resources, supportedLngs: codes, lng: preferredLanguage(), fallbackLng: 'en',
  keySeparator: false, nsSeparator: false, interpolation: { escapeValue: false },
})

export function chooseLanguage(code) {
  try { localStorage.setItem(storageKey, code) } catch { /* Session only. */ }
  // Creating a new on-device language model may require a user gesture.
  if (code !== 'en' && globalThis.Translator?.create) translator(code, true)
  return i18n.changeLanguage(code)
}

export default i18n
