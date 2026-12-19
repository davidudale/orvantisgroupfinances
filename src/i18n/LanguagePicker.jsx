import { useTranslation } from 'react-i18next'
import { chooseLanguage, languages, tags } from './index.js'

export default function LanguagePicker() {
  const { t, i18n } = useTranslation()
  return (
    <label className="language-picker" title={t('Language')}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="9.5" />
        <ellipse cx="12" cy="12" rx="4" ry="9.5" />
        <path d="M3 9h18M3 15h18" />
      </svg>
      {i18n.language.toUpperCase()} ▾
      <select aria-label={t('Language')} value={i18n.language}
        onChange={event => chooseLanguage(event.target.value)}>
        {Object.entries(languages).map(([code, name]) => (
          <option key={code} lang={tags[code] || code} value={code}>{name}</option>
        ))}
      </select>
    </label>
  )
}
