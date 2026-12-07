import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import pt from './locales/pt.json'
import en from './locales/en.json'
import fr from './locales/fr.json'

export const LANGUAGES = [
  { code: 'pt', label: 'Português' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
] as const

const STORAGE_KEY = 'kenon.lang'
const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
const initial = LANGUAGES.some((l) => l.code === stored) ? stored! : 'pt'

void i18n.use(initReactI18next).init({
  resources: { pt: { translation: pt }, en: { translation: en }, fr: { translation: fr } },
  lng: initial,
  fallbackLng: 'pt',
  interpolation: { escapeValue: false },
  returnNull: false,
})
if (typeof document !== 'undefined') document.documentElement.lang = initial === 'pt' ? 'pt-ST' : initial

export function setLanguage(code: string) {
  void i18n.changeLanguage(code)
  localStorage.setItem(STORAGE_KEY, code)
  document.documentElement.lang = code === 'pt' ? 'pt-ST' : code
}

export default i18n
