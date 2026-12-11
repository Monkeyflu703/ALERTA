import filipino from './fil.js'
import french from './fr.js'
import hindi from './hi.js'
import indonesian from './id.js'
import japanese from './ja.js'
import mandarin from './zh-CN.js'
import portuguese from './pt-BR.js'
import spanish from './es.js'

export const uiLanguageOptions = [
  { value: 'English', label: 'English', locale: 'en' },
  { value: 'Filipino', label: 'Filipino', locale: 'fil' },
  { value: 'Spanish', label: 'Español', locale: 'es' },
  { value: 'Mandarin Chinese', label: '简体中文', locale: 'zh-CN' },
  { value: 'French', label: 'Français', locale: 'fr' },
  { value: 'Portuguese (Brazil)', label: 'Português (Brasil)', locale: 'pt-BR' },
  { value: 'Indonesian', label: 'Bahasa Indonesia', locale: 'id' },
  { value: 'Japanese', label: '日本語', locale: 'ja' },
  { value: 'Hindi', label: 'हिन्दी', locale: 'hi' }
]

const localeTranslations = {
  English: {},
  Filipino: filipino,
  Spanish: spanish,
  'Mandarin Chinese': mandarin,
  French: french,
  'Portuguese (Brazil)': portuguese,
  Indonesian: indonesian,
  Japanese: japanese,
  Hindi: hindi
}

export default localeTranslations
