import { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import './App.css'
import Tesseract from 'tesseract.js'
import localeTranslations, { uiLanguageOptions } from './locales/index.js'
import GuideStepIllustration, { guideIllustrationScenes } from './GuideStepIllustration.jsx'

const icons = {
  shield: '♢', search: '⌕', bell: '◷', bookmark: '♡', upload: '⇧',
  text: '≡', chevron: '›', location: '⌖', clock: '◷', storm: '≋',
  warning: '!', check: '✓', phone: '▣', kit: '＋', home: '⌂',
  menu: '▦', close: '×', arrow: '→', save: '▽', flash: 'ϟ'
}

const warningText = `PAGASA WEATHER ADVISORY NO. 14

A Severe Tropical Storm is approaching the eastern portion of Luzon. Heavy to intense rainfall is expected within the next 24 hours. Coastal areas in Aurora and Quezon may experience storm surge. Residents in low-lying and landslide-prone areas are advised to evacuate to designated shelters.`

const guideDetails = {
  'Before a storm': { symbol: '♨', color: 'orange', source: 'PAGASA · NDRRMC', steps: [['Secure your home','Close windows and secure loose outdoor items.'],['Prepare an emergency kit','Pack water, food, medicine, flashlight, radio, batteries, and a power bank.'],['Make a family plan','Agree on evacuation routes, a meeting place, and contacts.'],['Charge essential devices','Charge phones and medical or lighting devices before conditions worsen.']] },
  'During an evacuation': { symbol: '⌂', color: 'blue', source: 'NDRRMC · Red Cross', steps: [['Follow official directions','Evacuate when authorities issue a mandatory or immediate order.'],['Use a safe route','Avoid flooded roads, landslide areas, bridges, and damaged structures.'],['Bring essentials','Take identification, medicine, cash, food, water, clothing, and a charged phone.'],['Check in with family','Notify a designated contact and use your prepared meeting point.']] },
  'First aid essentials': { symbol: '❤', color: 'green', source: 'Philippine Red Cross', steps: [['Check the scene','Make sure the area is safe before approaching an injured person.'],['Call for medical help','Contact emergency services for severe bleeding or breathing difficulty.'],['Control severe bleeding','Apply firm pressure with clean cloth or gauze until help arrives.'],['Protect the injured person','Only move someone if they are in immediate danger.']] },
  'Emergency contacts': { symbol: '☎', color: 'purple', source: 'NDRRMC · Red Cross · Local LGU', steps: [['Save emergency numbers','Store police, fire, medical, disaster-office, and local hotline numbers.'],['Save family contacts','Include relatives in different locations and an out-of-area contact.'],['Record shelter details','Write down the nearest evacuation center and local emergency office.'],['Keep a printed copy','Store an offline list in your emergency kit.']] },
  'Typhoon': { symbol: '≋', color: 'blue', source: 'PAGASA · NDRRMC', steps: [['Monitor official updates','Follow PAGASA warnings and local disaster-office instructions.'],['Secure your home','Close and secure windows, doors, and loose outdoor items.'],['Prepare an emergency kit','Pack water, food, medicine, flashlights, batteries, and a radio.'],['Evacuate when ordered','Move to a designated shelter and avoid flooded roads.']] },
  'Flood': { symbol: '≈', color: 'blue', source: 'PAGASA · NDRRMC', steps: [['Move to higher ground','Leave flood-prone areas before roads become impassable.'],['Avoid floodwater','Do not walk or drive through moving or contaminated water.'],['Protect essentials','Move documents, medicines, and valuables above the flood level.'],['Wait for clearance','Do not return until authorities confirm the area is safe.']] },
  'Earthquake': { symbol: '⌁', color: 'orange', source: 'PHIVOLCS · NDRRMC', steps: [['Drop, cover, and hold','Stay away from windows and heavy objects that may fall.'],['Stay put during shaking','Do not run outside while strong shaking is underway.'],['Expect aftershocks','Move carefully and avoid damaged buildings or landslide zones.'],['Check for hazards','Use stairs, not elevators, and watch for fire or gas leaks.']] },
  'Volcano': { symbol: '♨', color: 'orange', source: 'PHIVOLCS · NDRRMC', steps: [['Follow alert levels','Obey evacuation and exclusion-zone orders from authorities.'],['Protect against ash','Stay indoors and use well-fitted masks or cloth over your nose and mouth.'],['Seal indoor spaces','Close windows and doors when ash begins to enter.'],['Avoid ash-filled routes','Stay away from slopes and waterways affected by volcanic mudflows.']] },
  'Landslide': { symbol: '⌄', color: 'green', source: 'MGB · NDRRMC', steps: [['Watch for warning signs','Look for cracks, leaning posts, or sudden changes in water flow.'],['Move away immediately','Leave the slope or landslide path and go to stable ground.'],['Avoid streams and valleys','Do not cross areas below unstable slopes during heavy rain.'],['Report danger areas','Notify local disaster officials and warn neighboring residents.']] },
  'Tsunami': { symbol: '◒', color: 'purple', source: 'PHIVOLCS · NDRRMC', steps: [['Move inland or uphill','Leave the beach and low coastal areas immediately after a strong quake or warning.'],['Go on foot','Use the fastest safe route and avoid roads near the coast.'],['Stay in safe areas','Remain inland until authorities issue an official all-clear.'],['Do not watch the coast','A tsunami may include repeated and more powerful waves.']] },
  'Extreme heat': { symbol: '☀', color: 'orange', source: 'DOH · PAGASA', steps: [['Stay hydrated','Drink water regularly and avoid alcohol or sugary drinks.'],['Limit outdoor activity','Rest in shade or air-conditioned areas during the hottest hours.'],['Wear suitable clothing','Use lightweight, loose, and light-colored clothing.'],['Recognize heat illness','Move to cool areas and seek help for confusion, fainting, or vomiting.']] }
}

const translations = {
  English: {
    home: 'Home', guides: 'Guides', warnings: 'Warnings', saved: 'Saved', settings: 'Settings',
    notifications: 'Notifications', install: 'Install app', menu: 'Menu',
    welcomeLabel: 'WELCOME TO ALERTA', welcomeTitle1: 'Understand warnings.', welcomeTitle2: 'Prepare with confidence.',
    welcomeCopy: 'ALERTA helps you simplify submitted disaster announcements, review important details, and access preparedness guidance.',
    welcomeUnderstand: 'Understand warnings', welcomeUnderstandCopy: 'Review key details in clear language',
    welcomeTranslate: 'Translate announcements', welcomeTranslateCopy: 'Choose a target language',
    welcomePrepare: 'Prepare safely', welcomePrepareCopy: 'Use practical, sourced preparedness guides',
    welcomeLimit: 'ALERTA does not issue live alerts or replace disaster authorities. Always verify an announcement with recognized local and government sources.',
    continue: 'Continue to ALERTA',
    interpretWarning: 'Interpret a warning', exploreGuides: 'Explore guides', backHome: 'Back to home',
    submitWarning: 'Submit an official warning', submitCopy: 'Add the announcement you want ALERTA to simplify and explain.',
    pasteText: 'Paste text', uploadImage: 'Upload image', translateTo: 'Translate to',
    issuingSource: 'Issuing authority or source', publicationDate: 'Publication date',
    interpreting: 'Understanding your warning', interpretingCopy: 'ALERTA is simplifying the message and organizing the key details.',
    interpreted: 'INTERPRETED WARNING', aiInterpretation: 'AI-generated interpretation · verify with the issuing authority',
    hazardType: 'HAZARD TYPE', affectedAreas: 'AFFECTED AREAS', validUntil: 'VALID UNTIL',
    whatMeans: 'What this means', instructions: 'Important instructions', preparedness: 'PREPAREDNESS',
    stayReady: 'Stay ready', viewAll: 'View all', importantTerms: 'Important terms',
    originalAnnouncement: 'View original submitted announcement', saveWarning: 'Save warning',
    savedWarnings: 'Saved warnings', settingsTitle: 'Settings', preferredLanguage: 'Interface language',
    preferredCopy: 'Choose the language used for app menus and guidance.', privacy: 'Privacy',
    interfaceLanguage: 'Interface language',
    interfaceLanguageCopy: 'Choose the language used for app menus and guidance.',
    privacyCopy: 'Local storage and submitted information', about: 'About ALERTA',
    aboutCopy: 'Purpose, limitations, and sources', clearData: 'Clear local data',
    clearDataCopy: 'Delete saved warnings and preferences', guidesTitle: 'Be ready before disaster strikes',
    guidesCopy: 'Simple, verified actions for your safety.', openGuide: 'Open guide',
    noSaved: 'No saved warnings', noSavedCopy: 'Interpret a warning, then select “Save warning” to keep it on this device.',
    savedTitle: 'Saved warnings', savedCopy: 'Previously submitted warnings are shown as historical records.'
  },
  Filipino: {
    home: 'Tahanan', guides: 'Gabay', warnings: 'Mga Babala', saved: 'Naka-save', settings: 'Mga Setting',
    notifications: 'Mga Abiso', install: 'I-install ang app', menu: 'Menu',
    welcomeLabel: 'MALIGAYANG PAGDATING SA ALERTA', welcomeTitle1: 'Unawain ang mga babala.', welcomeTitle2: 'Maghanda nang may kumpiyansa.',
    welcomeCopy: 'Tinutulungan ka ng ALERTA na pasimplehin ang mga anunsyo tungkol sa sakuna, suriin ang mahalagang detalye, at makita ang mga gabay sa paghahanda.',
    welcomeUnderstand: 'Unawain ang mga babala', welcomeUnderstandCopy: 'Suriin ang mahalagang detalye sa malinaw na wika',
    welcomeTranslate: 'Isalin ang mga anunsyo', welcomeTranslateCopy: 'Pumili ng wikang pagsasalin',
    welcomePrepare: 'Maghanda nang ligtas', welcomePrepareCopy: 'Gumamit ng praktikal at pinagkunang gabay',
    welcomeLimit: 'Hindi naglalabas ng live na babala ang ALERTA at hindi pumapalit sa mga awtoridad sa sakuna. Palaging tiyakin ang anunsyo sa mga kinikilalang lokal at pambansang pinagmulan.',
    continue: 'Magpatuloy sa ALERTA',
    interpretWarning: 'I-interpret ang babala', exploreGuides: 'Tingnan ang mga gabay', backHome: 'Bumalik sa tahanan',
    submitWarning: 'Magsumite ng opisyal na babala', submitCopy: 'Idagdag ang anunsyo na nais pasimplehin at ipaliwanag ng ALERTA.',
    pasteText: 'I-paste ang teksto', uploadImage: 'Mag-upload ng larawan', translateTo: 'Isalin sa',
    issuingSource: 'Nagpalabas na awtoridad o pinagmulan', publicationDate: 'Petsa ng paglathala',
    interpreting: 'Pag-unawa sa iyong babala', interpretingCopy: 'Pinapasimple at inaayos ng ALERTA ang mensahe at mahalagang detalye.',
    interpreted: 'NA-INTERPRET NA BABALA', aiInterpretation: 'Interpretasyong ginawa ng AI · tiyakin sa nagpalabas na awtoridad',
    hazardType: 'URI NG PANGANIB', affectedAreas: 'APEKTADONG MGA LUGAR', validUntil: 'WASTO HANGGANG',
    whatMeans: 'Ang kahulugan nito', instructions: 'Mahahalagang tagubilin', preparedness: 'PAGHAHANDA',
    stayReady: 'Manatiling handa', viewAll: 'Tingnan lahat', importantTerms: 'Mahahalagang termino',
    originalAnnouncement: 'Tingnan ang orihinal na isinumiteng anunsyo', saveWarning: 'I-save ang babala',
    savedWarnings: 'Naka-save na babala', settingsTitle: 'Mga Setting', preferredLanguage: 'Ginustong wika',
    preferredCopy: 'Ginagamit sa susunod na interpretasyon', privacy: 'Pribasiya',
    privacyCopy: 'Lokal na storage at isinumiteng impormasyon', about: 'Tungkol sa ALERTA',
    aboutCopy: 'Layunin, limitasyon, at mga pinagmulan', clearData: 'Burahin ang lokal na datos',
    clearDataCopy: 'Burahin ang naka-save na babala at kagustuhan', guidesTitle: 'Maghanda bago dumating ang sakuna',
    guidesCopy: 'Simple at napatunayang hakbang para sa iyong kaligtasan.', openGuide: 'Buksan ang gabay',
    noSaved: 'Walang naka-save na babala', noSavedCopy: 'I-interpret ang isang babala, pagkatapos piliin ang “I-save ang babala” upang itago ito sa device.',
    savedTitle: 'Naka-save na babala', savedCopy: 'Ipinapakita bilang makasaysayang tala ang mga naunang isinumiteng babala.'
  },
  Spanish: {
    home: 'Inicio', guides: 'Guías', warnings: 'Alertas', saved: 'Guardadas', settings: 'Configuración',
    notifications: 'Notificaciones', install: 'Instalar app', menu: 'Menú',
    welcomeLabel: 'BIENVENIDO A ALERTA', welcomeTitle1: 'Comprenda las alertas.', welcomeTitle2: 'Prepárese con confianza.',
    welcomeCopy: 'ALERTA ayuda a simplificar anuncios de desastres, revisar detalles importantes y consultar guías de preparación.',
    welcomeUnderstand: 'Comprender alertas', welcomeUnderstandCopy: 'Revise detalles importantes con claridad',
    welcomeTranslate: 'Traducir anuncios', welcomeTranslateCopy: 'Elija el idioma de destino',
    welcomePrepare: 'Prepárese con seguridad', welcomePrepareCopy: 'Use guías prácticas y verificadas',
    welcomeLimit: 'ALERTA no emite alertas en vivo ni sustituye a las autoridades. Verifique siempre el anuncio con fuentes locales y gubernamentales reconocidas.',
    continue: 'Continuar a ALERTA',
    interpretWarning: 'Interpretar una alerta', exploreGuides: 'Explorar guías', backHome: 'Volver al inicio',
    submitWarning: 'Enviar una alerta oficial', submitCopy: 'Añada el anuncio que desea que ALERTA simplifique y explique.',
    pasteText: 'Pegar texto', uploadImage: 'Subir imagen', translateTo: 'Traducir a',
    issuingSource: 'Autoridad emisora o fuente', publicationDate: 'Fecha de publicación',
    interpreting: 'Comprendiendo su alerta', interpretingCopy: 'ALERTA está simplificando el mensaje y organizando los detalles clave.',
    interpreted: 'ALERTA INTERPRETADA', aiInterpretation: 'Interpretación generada por IA · verifique con la autoridad emisora',
    hazardType: 'TIPO DE PELIGRO', affectedAreas: 'ÁREAS AFECTADAS', validUntil: 'VÁLIDA HASTA',
    whatMeans: 'Qué significa', instructions: 'Instrucciones importantes', preparedness: 'PREPARACIÓN',
    stayReady: 'Manténgase preparado', viewAll: 'Ver todo', importantTerms: 'Términos importantes',
    originalAnnouncement: 'Ver el anuncio original enviado', saveWarning: 'Guardar alerta',
    savedWarnings: 'Alertas guardadas', settingsTitle: 'Configuración', preferredLanguage: 'Idioma preferido',
    preferredCopy: 'Se usa en futuras interpretaciones', privacy: 'Privacidad',
    privacyCopy: 'Almacenamiento local e información enviada', about: 'Acerca de ALERTA',
    aboutCopy: 'Propósito, limitaciones y fuentes', clearData: 'Borrar datos locales',
    clearDataCopy: 'Eliminar alertas guardadas y preferencias', guidesTitle: 'Prepárese antes de que llegue el desastre',
    guidesCopy: 'Acciones simples y verificadas para su seguridad.', openGuide: 'Abrir guía',
    noSaved: 'No hay alertas guardadas', noSavedCopy: 'Interprete una alerta y seleccione “Guardar alerta” para conservarla en este dispositivo.',
    savedTitle: 'Alertas guardadas', savedCopy: 'Las alertas enviadas anteriormente se muestran como registros históricos.'
  }
}

const interfaceText = [
  'Use your browser menu and choose Install app',
  'Removed from saved warnings',
  'Warning saved locally',
  'All warnings are up to date',
  'No new notifications',
  'Open app menu',
  'ALERTA home',
  'Main navigation',
  'Mobile navigation',
  'added',
  'Disaster information, made clear',
  'Know what’s happening.',
  'Be ready for what’s next.',
  'Understand official warnings and get practical steps to keep yourself and your community safe.',
  'Interpret a warning',
  'Explore guides',
  'Informational example',
  'Bookmark',
  'View simplified warning',
  'DISASTER GUIDANCE',
  'Emergency Disaster List',
  'Storm, wind, and rain',
  'Rising water and flooding',
  'Shaking and aftershocks',
  'Ash, lava, and eruption',
  'Slope and ground movement',
  'Coastal waves and surge',
  'Heat illness and dehydration',
  'STEP 1 OF 3',
  'Official warning text',
  'Uploaded warning preview',
  'Remove',
  'Upload a warning image',
  'PNG or JPG · Maximum 10 MB',
  'Choose file',
  'Please upload a PNG or JPG image.',
  'Image must be 10 MB or smaller.',
  'Paste the official warning text before interpreting.',
  'Upload an announcement image before interpreting.',
  'Provide at least 20 characters of warning text.',
  'Warning text is too long.',
  'The local Ollama model was not found. Configure OLLAMA_MODEL and ensure it is installed.',
  'The local AI service could not complete this interpretation.',
  'The AI API key is not configured on the server.',
  'The AI service is busy. Please try again shortly.',
  'The AI service could not complete the interpretation.',
  'AI interpretation is not configured on the server. Configure an API key or local Ollama.',
  'The AI service returned an incomplete response.',
  'The AI service returned an invalid response.',
  'The AI service returned an incomplete interpretation.',
  'The warning could not be interpreted.',
  'Could not reach the AI server.',
  'Could not reach the AI server. Keep Ollama and the ALERTA API running on this computer.',
  'OCR could not extract readable text. Upload a clearer image or paste the warning text.',
  'Example: PAGASA, NDRRMC, local authority',
  'Type or choose a language',
  'Other language…',
  'Use language',
  'Interpret warning',
  'Could not interpret this warning',
  'Edit submission',
  'Retry',
  'Cancel processing',
  'Back to home',
  'Warning',
  'AI interpretation',
  'PREPAREDNESS',
  'Emergency kit ready',
  'Family plan prepared',
  'Important documents secured',
  'Devices fully charged',
  'Extra food and water',
  'From verified sources',
  'View original submitted announcement',
  'YOUR LOCAL STORAGE',
  'Saved advisory',
  'HISTORICAL',
  'Saved',
  'Verify whether this warning is still current.',
  'View',
  'Delete',
  'Delete this saved warning?',
  'APPLICATION',
  'Privacy: warning data stays locally stored on this device',
  'Clear all saved warnings and app data?',
  'Local app data cleared',
  'Back to settings',
  'About ALERTA',
  'ALERTA is a cross-platform disaster-warning interpretation and preparedness assistant. It helps users understand submitted announcements and connect with curated preparedness information.',
  'Important limitations',
  'ALERTA does not issue live official alerts.',
  'On-demand translations can contain errors. Verify critical instructions with the original official source.',
  'Local rules and government instructions take priority.',
  'AI-generated simplifications should be compared with the original warning.',
  'No location is declared safe by the application.',
  'Recognized sources',
  'PAGASA, NDRRMC, Philippine Red Cross, and relevant local government offices. General guides require local verification before use.',
  'PREPAREDNESS GUIDES',
  'Be ready before disaster strikes',
  'Simple, verified actions for your safety.',
  'Prepare your home and emergency supplies',
  'Know where to go and what to bring',
  'Basic care for injuries and emergencies',
  'Important numbers to keep on hand',
  'Open guide',
  'Back to guides',
  'VERIFIED PREPAREDNESS GUIDE',
  'Preparation steps',
  'complete',
  'Verified information',
  'Back to home',
  'OPEN ACCESS',
  'ALERTA Menu',
  'No account or sign-in required',
  'Saved warnings',
  'Guide tasks done',
  'Review warnings stored on this device',
  'Preparedness guides',
  'Browse hazard safety information',
  'Settings',
  'Language, privacy, and app data',
  'Purpose and information sources',
  'Typhoon',
  'Flood',
  'Earthquake',
  'Volcano',
  'Landslide',
  'Tsunami',
  'Extreme heat',
  'Before a storm',
  'During an evacuation',
  'First aid essentials',
  'Emergency contacts',
  'Secure your home',
  'Close windows and secure loose outdoor items.',
  'Prepare an emergency kit',
  'Pack water, food, medicine, flashlight, radio, batteries, and a power bank.',
  'Make a family plan',
  'Agree on evacuation routes, a meeting place, and contacts.',
  'Charge essential devices',
  'Charge phones and medical or lighting devices before conditions worsen.',
  'Follow official directions',
  'Evacuate when authorities issue a mandatory or immediate order.',
  'Use a safe route',
  'Avoid flooded roads, landslide areas, bridges, and damaged structures.',
  'Bring essentials',
  'Take identification, medicine, cash, food, water, clothing, and a charged phone.',
  'Check in with family',
  'Notify a designated contact and use your prepared meeting point.',
  'Check the scene',
  'Make sure the area is safe before approaching an injured person.',
  'Call for medical help',
  'Contact emergency services for severe bleeding or breathing difficulty.',
  'Control severe bleeding',
  'Apply firm pressure with clean cloth or gauze until help arrives.',
  'Protect the injured person',
  'Only move someone if they are in immediate danger.',
  'Save emergency numbers',
  'Store police, fire, medical, disaster-office, and local hotline numbers.',
  'Save family contacts',
  'Include relatives in different locations and an out-of-area contact.',
  'Record shelter details',
  'Write down the nearest evacuation center and local emergency office.',
  'Keep a printed copy',
  'Store an offline list in your emergency kit.',
  'Monitor official updates',
  'Follow PAGASA warnings and local disaster-office instructions.',
  'Evacuate when ordered',
  'Move to a designated shelter and avoid flooded roads.',
  'Move to higher ground',
  'Leave flood-prone areas before roads become impassable.',
  'Avoid floodwater',
  'Do not walk or drive through moving or contaminated water.',
  'Protect essentials',
  'Move documents, medicines, and valuables above the flood level.',
  'Wait for clearance',
  'Do not return until authorities confirm the area is safe.',
  'Drop, cover, and hold',
  'Stay away from windows and heavy objects that may fall.',
  'Stay put during shaking',
  'Do not run outside while strong shaking is underway.',
  'Expect aftershocks',
  'Move carefully and avoid damaged buildings or landslide zones.',
  'Check for hazards',
  'Use stairs, not elevators, and watch for fire or gas leaks.',
  'Follow alert levels',
  'Obey evacuation and exclusion-zone orders from authorities.',
  'Protect against ash',
  'Stay indoors and use well-fitted masks or cloth over your nose and mouth.',
  'Seal indoor spaces',
  'Close windows and doors when ash begins to enter.',
  'Avoid ash-filled routes',
  'Stay away from slopes and waterways affected by volcanic mudflows.',
  'Watch for warning signs',
  'Look for cracks, leaning posts, or sudden changes in water flow.',
  'Move away immediately',
  'Leave the slope or landslide path and go to stable ground.',
  'Avoid streams and valleys',
  'Do not cross areas below unstable slopes during heavy rain.',
  'Report danger areas',
  'Notify local disaster officials and warn neighboring residents.',
  'Move inland or uphill',
  'Leave the beach and low coastal areas immediately after a strong quake or warning.',
  'Go on foot',
  'Use the fastest safe route and avoid roads near the coast.',
  'Stay in safe areas',
  'Remain inland until authorities issue an official all-clear.',
  'Do not watch the coast',
  'A tsunami may include repeated and more powerful waves.',
  'Stay hydrated',
  'Drink water regularly and avoid alcohol or sugary drinks.',
  'Limit outdoor activity',
  'Rest in shade or air-conditioned areas during the hottest hours.',
  'Wear suitable clothing',
  'Use lightweight, loose, and light-colored clothing.',
  'Recognize heat illness',
  'Move to cool areas and seek help for confusion, fainting, or vomiting.',
  'A strong storm is affecting the area. Heavy rainfall, flooding, landslides, and dangerous winds may occur.',
  'Heavy rain or rising water may create dangerous flooding. Move valuables and people to safer ground.',
  'A seismic event or increased earthquake activity may put people and buildings at risk.',
  'Volcanic hazards may include ash, falling debris, or harmful gases. Avoid the affected zone.',
  'Fire conditions may spread quickly. Avoid smoke and be ready to evacuate if directed.',
  'Dangerous coastal flooding or sea-level changes may occur. Move away from beaches and low-lying shoreline areas.',
  'The submitted advisory contains an important safety alert. Follow instructions from your local authorities.',
  'Evacuate when directed',
  'Move to an authorized shelter and do not return until officials give clearance.',
  'Move away from floods',
  'Avoid low-lying roads, waterways, landslide areas, and fast-moving water.',
  'Go inland or uphill',
  'Move to higher ground away from beaches and coastal waterways.',
  'After shaking stops, move away from damaged structures and follow official updates.',
  'Avoid smoke and flames',
  'Close doors and windows if safe, and evacuate along designated routes.',
  'Follow official instructions',
  'Use trusted government alerts and emergency hotlines for the latest direction.',
  'Stay indoors, close windows, and use a well-fitted mask or cloth over your nose and mouth.',
  'Close doors and windows if safe, and evacuate along designated routes.',
  'Severe Tropical Storm',
  'Coastal Flooding / Storm Surge',
  'Earthquake Advisory',
  'Volcanic Activity Advisory',
  'Wildfire Advisory',
  'Flood Warning',
  'General Emergency Advisory',
  'Your submitted location',
  'Follow the latest official update',
  'Back to guides'
]

const allInterfaceText = [...new Set([
  ...interfaceText,
  ...Object.entries(guideDetails).flatMap(([guide, details]) => [
    guide,
    ...details.steps.flatMap(([title, detail]) => [title, detail])
  ])
])]
const localeSourceTexts = new Set([...Object.values(translations.English), ...allInterfaceText])
const incompleteLocales = []
for (const option of uiLanguageOptions.filter(({ value }) => value !== 'English')) {
  const missingTexts = [...localeSourceTexts].filter(
    (sourceText) => typeof localeTranslations[option.value]?.[sourceText] !== 'string'
      || !localeTranslations[option.value][sourceText].trim()
  )
  if (missingTexts.length) incompleteLocales.push(
    `${option.value}: ${missingTexts.slice(0, 8).join(' | ')}`
  )
}
if (incompleteLocales.length) throw new Error(`Incomplete bundled UI translations: ${incompleteLocales.join('; ')}`)
const interpretationLanguageOptions = uiLanguageOptions.filter(
  ({ value }) => ['English', 'Filipino', 'Spanish'].includes(value)
)

function Icon({ name, className = '' }) {
  return <span className={`icon ${className}`} aria-hidden="true">{icons[name]}</span>
}

function LanguageInput({ value, label, onChange, translate }) {
  const isPresetLanguage = interpretationLanguageOptions.some((option) => option.value === value)
  const [customMode, setCustomMode] = useState(!isPresetLanguage)
  const [draft, setDraft] = useState(isPresetLanguage ? '' : value)

  const commit = () => {
    const nextLanguage = draft.trim().slice(0, 40)
    if (nextLanguage) onChange(nextLanguage)
  }

  return (
    <span className="language-control">
      <select
        aria-label={label}
        onChange={(event) => {
          if (event.target.value === '__custom__') {
            setCustomMode(true)
            setDraft('')
            return
          }
          setCustomMode(false)
          setDraft('')
          onChange(event.target.value)
        }}
        value={customMode ? '__custom__' : value}
      >
        {interpretationLanguageOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        <option value="__custom__">{translate('Other language…')}</option>
      </select>
      {customMode && (
        <span className="custom-language-entry">
          <input
            aria-label={translate('Type or choose a language')}
            autoComplete="off"
            maxLength={40}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commit()
              }
            }}
            placeholder={translate('Type or choose a language')}
            value={draft}
          />
          <button type="button" disabled={!draft.trim()} onClick={commit}>{translate('Use language')}</button>
        </span>
      )}
    </span>
  )
}

function getApiCandidates(endpoint) {
  const configuredApi = import.meta.env.VITE_AI_API_URL
  const configuredEndpoint = configuredApi
    ? configuredApi.replace(/interpret\/?$/, endpoint)
    : ''
  const nativeCandidates = Capacitor.getPlatform() === 'android'
    ? [`http://10.0.2.2:8787/api/${endpoint}`, `http://192.168.86.30:8787/api/${endpoint}`]
    : Capacitor.isNativePlatform()
      ? [`http://192.168.86.30:8787/api/${endpoint}`]
      : []

  return [
    ...(configuredEndpoint ? [configuredEndpoint] : []),
    ...nativeCandidates,
    `/api/${endpoint}`
  ].filter((url, index, urls) => urls.indexOf(url) === index)
}

function App() {
  const [screen, setScreen] = useState(() => localStorage.getItem('alerta-onboarded') === 'true' ? 'home' : 'welcome')
  const [inputTab, setInputTab] = useState('text')
  const [text, setText] = useState(warningText)
  const [uiLanguage, setUiLanguage] = useState(() => {
    const storedLanguage = localStorage.getItem('alerta-ui-language')
    if (uiLanguageOptions.some((option) => option.value === storedLanguage)) return storedLanguage
    const legacyLanguage = localStorage.getItem('alerta-language')
    return uiLanguageOptions.some((option) => option.value === legacyLanguage) ? legacyLanguage : 'English'
  })
  const [language, setLanguage] = useState(() => (
    localStorage.getItem('alerta-interpretation-language')
    || localStorage.getItem('alerta-language')
    || 'English'
  ))
  const [savedWarnings, setSavedWarnings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('alerta-saved-warnings') || '[]') } catch { return [] }
  })
  const [toast, setToast] = useState('')
  const [checks, setChecks] = useState([true, true, false, false, false])
  const [imageFile, setImageFile] = useState(null)
  const [processingProgress, setProcessingProgress] = useState(0)
  const [installPrompt, setInstallPrompt] = useState(null)
  const [selectedGuide, setSelectedGuide] = useState(null)
  const [guideChecks, setGuideChecks] = useState({})
  const [source, setSource] = useState('')
  const [publicationDate, setPublicationDate] = useState('')
  const [formError, setFormError] = useState('')
  const [aiInterpretation, setAiInterpretation] = useState(null)
  const [interpretationError, setInterpretationError] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  const t = (key) => {
    const sourceText = translations.English[key] || key
    return localeTranslations[uiLanguage]?.[sourceText]
      || translations[uiLanguage]?.[key]
      || sourceText
  }

  const updateUiLanguage = (nextLanguage) => {
    if (!uiLanguageOptions.some((option) => option.value === nextLanguage)) return
    setUiLanguage(nextLanguage)
    localStorage.setItem('alerta-ui-language', nextLanguage)
  }

  const updateLanguage = (nextLanguage) => {
    const normalized = typeof nextLanguage === 'string' ? nextLanguage.trim().slice(0, 40) : ''
    if (!normalized) return
    setLanguage(normalized)
    localStorage.setItem('alerta-interpretation-language', normalized)
    localStorage.setItem('alerta-language', normalized)
  }

  useEffect(() => {
    const locale = uiLanguageOptions.find((option) => option.value === uiLanguage)
    document.documentElement.lang = locale?.locale || 'en'
    document.documentElement.dir = 'ltr'
  }, [uiLanguage])

  const showToast = (message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2200)
  }

  const goHome = () => setScreen('home')

  useEffect(() => {
    if (screen !== 'processing') return
    let cancelled = false

    const processWarning = async () => {
      setInterpretationError('')
      setAiInterpretation(null)
      let sourceText = text
      try {
        if (inputTab === 'image' && imageFile) {
          setProcessingProgress(20)
          const result = await Tesseract.recognize(imageFile, 'eng', {
            logger: (event) => {
              if (!cancelled && event.status === 'recognizing text') setProcessingProgress(Math.max(20, Math.round(event.progress * 55)))
            }
          })
          sourceText = result.data.text.trim()
          if (!sourceText) throw new Error('OCR could not extract readable text. Upload a clearer image or paste the warning text.')
        } else {
          setProcessingProgress(35)
        }

        setProcessingProgress(65)
        const apiCandidates = getApiCandidates('interpret')

        let response = null
        let payload = {}
        let lastApiError = ''
        for (const apiUrl of apiCandidates) {
          try {
            response = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: sourceText, language, source, publicationDate })
            })
            payload = await response.json().catch(() => ({}))
            if (response.ok) break
            lastApiError = payload.error || 'The warning could not be interpreted.'
          } catch {
            lastApiError = 'Could not reach the AI server. Keep Ollama and the ALERTA API running on this computer.'
          }
        }
        if (!response?.ok) throw new Error(lastApiError || 'Could not reach the AI server.')
        if (!payload.interpretation) throw new Error('The AI service returned an incomplete interpretation.')
        const interpretation = payload.interpretation
        if (typeof interpretation !== 'object' || Array.isArray(interpretation)) throw new Error('The AI service returned an incomplete interpretation.')

        if (!cancelled) {
          if (inputTab === 'image') setText(sourceText)
          setAiInterpretation(payload.interpretation)
          setProcessingProgress(100)
          setScreen('result')
        }
      } catch (error) {
        if (!cancelled) {
          setInterpretationError(error instanceof Error ? error.message : 'The warning could not be interpreted.')
          setProcessingProgress(0)
        }
      }
    }

    processWarning()
    return () => { cancelled = true }
  }, [screen, inputTab, imageFile, text, language, source, publicationDate, retryKey])

  const analyzeWarning = (source) => {
    const lower = source.toLowerCase()
    const isTyphoon = /typhoon|tropical storm|cyclone|hurricane/.test(lower)
    const isFlood = /flood|flash flood|heavy rain|rainfall/.test(lower)
    const isEarthquake = /earthquake|seismic|tremor/.test(lower)
    const isVolcano = /volcano|volcanic|eruption|ashfall/.test(lower)
    const isFire = /wildfire|bushfire|forest fire/.test(lower)
    const isTsunami = /tsunami|storm surge|coastal/.test(lower)
    const hasEvacuate = /evacuate|evacuation|leave immediately/.test(lower)

    let hazard = 'General Emergency Advisory'
    let hazardIcon = 'warning'
    if (isTyphoon) { hazard = 'Severe Tropical Storm'; hazardIcon = 'storm' }
    else if (isTsunami) { hazard = 'Coastal Flooding / Storm Surge'; hazardIcon = 'storm' }
    else if (isEarthquake) { hazard = 'Earthquake Advisory'; hazardIcon = 'flash' }
    else if (isVolcano) { hazard = 'Volcanic Activity Advisory'; hazardIcon = 'flash' }
    else if (isFire) { hazard = 'Wildfire Advisory'; hazardIcon = 'flash' }
    else if (isFlood) { hazard = 'Flood Warning'; hazardIcon = 'storm' }

    const areaMatch = source.match(/(?:in|at|for)\s+([A-Z][A-Za-z .,&-]{3,70}?)(?:\.|\n|$)/)
    const areaLine = source.match(/(?:affected areas?|areas?|provinces?|cities?):\s*([^\n]+)/i)
    const areas = areaLine?.[1]?.trim() || areaMatch?.[1]?.trim() || 'Your submitted location'

    const timingMatch = source.match(/(?:within|valid for|until|next)\s+([^.\n]{3,45})/i)
    const timing = timingMatch ? `${timingMatch[0].replace(/^./, (c) => c.toUpperCase())}.` : 'Follow the latest official update'

    const summary = isTyphoon
      ? 'A strong storm is affecting the area. Heavy rainfall, flooding, landslides, and dangerous winds may occur.'
      : isFlood
        ? 'Heavy rain or rising water may create dangerous flooding. Move valuables and people to safer ground.'
        : isEarthquake
          ? 'A seismic event or increased earthquake activity may put people and buildings at risk.'
          : isVolcano
            ? 'Volcanic hazards may include ash, falling debris, or harmful gases. Avoid the affected zone.'
            : isFire
              ? 'Fire conditions may spread quickly. Avoid smoke and be ready to evacuate if directed.'
              : isTsunami
                ? 'Dangerous coastal flooding or sea-level changes may occur. Move away from beaches and low-lying shoreline areas.'
                : 'The submitted advisory contains an important safety alert. Follow instructions from your local authorities.'

    const instructions = []
    if (hasEvacuate) instructions.push(['Evacuate when directed', 'Move to an authorized shelter and do not return until officials give clearance.'])
    if (isTyphoon || isFlood) instructions.push(['Move away from floods', 'Avoid low-lying roads, waterways, landslide areas, and fast-moving water.'])
    if (isTsunami) instructions.push(['Go inland or uphill', 'Move to higher ground away from beaches and coastal waterways.'])
    if (isEarthquake) instructions.push(['Drop, cover, and hold', 'After shaking stops, move away from damaged structures and follow official updates.'])
    if (isVolcano) instructions.push(['Protect from ash', 'Stay indoors, close windows, and use a well-fitted mask or cloth over your nose and mouth.'])
    if (isFire) instructions.push(['Avoid smoke and flames', 'Close doors and windows if safe, and evacuate along designated routes.'])
    if (!instructions.length) instructions.push(['Follow official instructions', 'Use trusted government alerts and emergency hotlines for the latest direction.'])

    return { hazard, hazardIcon, areas, timing, summary, instructions }
  }

  const warning = aiInterpretation ? {
    hazard: aiInterpretation.hazard,
    hazardIcon: /storm|typhoon|cyclone|hurricane|flood|rain/i.test(aiInterpretation.hazard) ? 'storm' : /earthquake|seismic/i.test(aiInterpretation.hazard) ? 'flash' : /fire|wildfire/i.test(aiInterpretation.hazard) ? 'flash' : 'warning',
    areas: aiInterpretation.affectedAreas,
    timing: aiInterpretation.validUntil,
    summary: aiInterpretation.whatThisMeans,
    instructions: aiInterpretation.instructions.map((item) => [item.title, item.detail]),
    authority: aiInterpretation.authority,
    publicationDate: aiInterpretation.publicationDate,
    warningLevel: aiInterpretation.warningLevel,
    importantTerms: aiInterpretation.importantTerms,
    originalLanguage: aiInterpretation.originalLanguage,
    translationLanguage: aiInterpretation.translationLanguage
  } : analyzeWarning(text || warningText)
  const displayWarningCopy = (copy) => aiInterpretation ? copy : t(copy)

  useEffect(() => {
    const handleInstall = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    window.addEventListener('beforeinstallprompt', handleInstall)
    return () => window.removeEventListener('beforeinstallprompt', handleInstall)
  }, [])

  const installApp = async () => {
    if (!installPrompt) {
      showToast(t('Use your browser menu and choose Install app'))
      return
    }
    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  const saveCurrentWarning = () => {
    const exists = savedWarnings.some((item) => item.original === text)
    if (exists) {
      const updated = savedWarnings.filter((item) => item.original !== text)
      setSavedWarnings(updated)
      localStorage.setItem('alerta-saved-warnings', JSON.stringify(updated))
      showToast(t('Removed from saved warnings'))
      return
    }
    const item = { id: Date.now(), original: text, interpreted: warning, language, source, publicationDate, submittedAt: new Date().toISOString() }
    const updated = [item, ...savedWarnings]
    setSavedWarnings(updated)
    localStorage.setItem('alerta-saved-warnings', JSON.stringify(updated))
    showToast(t('Warning saved locally'))
  }

  const saved = savedWarnings.some((item) => item.original === text)

  return (
    <div className="app-shell">
      {toast && <div className="toast"><Icon name="check" /> {toast}</div>}

      <header className="topbar">
        <button className="brand" onClick={goHome} aria-label={t('ALERTA home')}>
          <span className="brand-mark"><Icon name="shield" /></span>
          <span>ALERTA</span>
        </button>
        {screen !== 'welcome' && (
          <nav className="topnav" aria-label={t('Main navigation')}>
            <button className={screen === 'home' ? 'active' : ''} onClick={goHome}>{t('home')}</button>
            <button onClick={() => setScreen('guides')}>{t('guides')}</button>
            <button onClick={() => showToast(t('All warnings are up to date'))}>{t('warnings')}</button>
            <button onClick={() => setScreen('saved')}>{t('saved')}</button>
            <button onClick={() => setScreen('settings')}>{t('settings')}</button>
          </nav>
        )}
        <div className="top-actions">
          <button className="icon-btn" onClick={() => showToast(t('No new notifications'))} aria-label={t('notifications')}><Icon name="bell" /></button>
          <button className="profile" onClick={() => setScreen('profile')} aria-label={t('Open app menu')}>A</button>
          <button className="install-btn" onClick={installApp}>{t('install')}</button>
        </div>
      </header>

      {screen === 'home' && (
        <main className="home-main">
          <section className="hero-section">
            <div className="hero-copy">
              <div className="eyebrow"><span className="live-dot"></span> {t('Disaster information, made clear')}</div>
              <h1>{t('Know what’s happening.')}<br/><span>{t('Be ready for what’s next.')}</span></h1>
              <p>{t('Understand official warnings and get practical steps to keep yourself and your community safe.')}</p>
              <div className="hero-actions">
                <button className="primary-btn" onClick={() => setScreen('input')}><Icon name="flash" /> {t('Interpret a warning')}</button>
                <button className="secondary-btn" onClick={() => setScreen('guides')}>{t('Explore guides')} <Icon name="arrow" /></button>
              </div>
            </div>

            <div className="warning-preview">
              <div className="preview-top">
                <div className="status-pill"><span></span> {t('Informational example')}</div>
                <button aria-label={t('Bookmark')}><Icon name="bookmark" /></button>
              </div>
              <div className="storm-icon"><Icon name={warning.hazardIcon} /></div>
              <div className="preview-title">
                <span>{t(warning.hazard)}</span>
                <strong>{t(warning.summary)}</strong>
              </div>
              <div className="preview-meta">
                <span><Icon name="location" /> {displayWarningCopy(warning.areas)}</span>
                <span><Icon name="clock" /> {displayWarningCopy(warning.timing)}</span>
              </div>
              <button className="preview-link" onClick={() => setScreen('result')}>{t('View simplified warning')} <Icon name="chevron" /></button>
            </div>
          </section>

          <section className="quick-section">
            <div className="section-heading"><div><span className="section-kicker">{t('DISASTER GUIDANCE')}</span><h2>{t('Emergency Disaster List')}</h2></div></div>
            <div className="action-grid">
              {[
                ['≋', 'Typhoon', 'Storm, wind, and rain', 'blue'],
                ['≈', 'Flood', 'Rising water and flooding', 'blue'],
                ['⌁', 'Earthquake', 'Shaking and aftershocks', 'orange'],
                ['♨', 'Volcano', 'Ash, lava, and eruption', 'orange'],
                ['⌄', 'Landslide', 'Slope and ground movement', 'green'],
                ['◒', 'Tsunami', 'Coastal waves and surge', 'purple'],
                ['☀', 'Extreme heat', 'Heat illness and dehydration', 'orange']
              ].map(([symbol, title, copy, color]) => (
                <button className="action-card disaster-card" key={title} onClick={() => { setSelectedGuide(title); setScreen('guide-detail') }}>
                  <span className={`action-icon ${color}`}>{symbol}</span>
                  <span><strong>{t(title)}</strong><small>{t(copy)}</small></span>
                  <Icon name="chevron" />
                </button>
              ))}
            </div>
          </section>

        </main>
      )}

      {screen === 'input' && (
        <main className="page-main">
          <button className="back-btn" onClick={goHome}>‹ <span>{t('backHome')}</span></button>
          <section className="input-layout">
            <div className="page-heading">
              <span className="step-label">{t('STEP 1 OF 3')}</span>
              <h1>{t('submitWarning')}</h1>
              <p>{t('submitCopy')}</p>
            </div>
            <div className="input-card">
              <div className="tab-list">
                <button className={inputTab === 'text' ? 'active' : ''} onClick={() => setInputTab('text')}><Icon name="text" /> {t('pasteText')}</button>
                <button className={inputTab === 'image' ? 'active' : ''} onClick={() => setInputTab('image')}><Icon name="upload" /> {t('uploadImage')}</button>
              </div>
              {inputTab === 'text' ? (
                <textarea value={text} onChange={(e) => setText(e.target.value)} aria-label={t('Official warning text')} />
              ) : (
                <label className="upload-zone">
                  <input type="file" accept="image/png,image/jpeg" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (!['image/png','image/jpeg'].includes(file.type)) { setFormError('Please upload a PNG or JPG image.'); return } if (file.size > 10 * 1024 * 1024) { setFormError('Image must be 10 MB or smaller.'); return } setFormError(''); setImageFile(file); showToast(`${file.name} ${t('added')}`) }} />
                  {imageFile && <div className="image-preview"><img src={URL.createObjectURL(imageFile)} alt={t('Uploaded warning preview')} /><button type="button" onClick={(event) => { event.preventDefault(); setImageFile(null); setText('') }}>{t('Remove')}</button></div>}
                  <span className="upload-icon"><Icon name="upload" /></span>
                  <strong>{t('Upload a warning image')}</strong>
                  <small>{t('PNG or JPG · Maximum 10 MB')}</small>
                  <span className="choose-btn">{t('Choose file')}</span>
                </label>
              )}
              {formError && <div className="form-error" role="alert">{t(formError)}</div>}
              <div className="warning-meta-fields">
                <label>{t('issuingSource')}
                  <input value={source} onChange={(e) => setSource(e.target.value)} placeholder={t('Example: PAGASA, NDRRMC, local authority')} />
                </label>
                <label>{t('publicationDate')}
                  <input type="date" value={publicationDate} onChange={(e) => setPublicationDate(e.target.value)} />
                </label>
              </div>
              <div className="input-footer">
                <div className="language-picker-field">
                  <span>{t('translateTo')}</span>
                  <LanguageInput
                    key={language}
                    value={language}
                    label={t('translateTo')}
                    onChange={updateLanguage}
                    translate={t}
                  />
                </div>
                <button className="primary-btn" onClick={() => { if (inputTab === 'text' && !text.trim()) { setFormError('Paste the official warning text before interpreting.') ; return } if (inputTab === 'image' && !imageFile) { setFormError('Upload an announcement image before interpreting.'); return } setFormError(''); setProcessingProgress(18); setScreen('processing') }}>{t('Interpret warning')} <Icon name="arrow" /></button>
              </div>
            </div>
          </section>
        </main>
      )}

      {screen === 'processing' && (
        <main className="processing-main">
          <div className="processing-card">
            <div className="processing-orbit"><Icon name="shield" /></div>
            <h1>{t('interpreting')}</h1>
            <p>{t('interpretingCopy')}</p>
            <div className="progress-track"><span style={{ width: `${processingProgress}%` }}></span></div>
          </div>
          {interpretationError && <div className="processing-error" role="alert"><strong>{t('Could not interpret this warning')}</strong><p>{t(interpretationError)}</p><button className="secondary-btn" onClick={() => setScreen('input')}>{t('Edit submission')}</button><button className="primary-btn" onClick={() => { setProcessingProgress(18); setRetryKey((value) => value + 1) }}>{t('Retry')}</button></div>}
          <button className="secondary-btn processing-cancel" onClick={() => setScreen('input')}>{t('Cancel processing')}</button>
        </main>
      )}

      {screen === 'result' && (
        <main className="page-main result-page">
          <button className="back-btn" onClick={goHome}>‹ <span>{t('Back to home')}</span></button>
          <section className="result-heading">
            <div>
              <span className="step-label">{t('interpreted')}</span>
              <h1>{displayWarningCopy(warning.hazard)} {t('Warning')}</h1>
              <p><span className="verified"><Icon name="check" /> {t('aiInterpretation')}</span></p>
            </div>
            <button className={saved ? 'save-btn saved' : 'save-btn'} onClick={saveCurrentWarning}><Icon name="bookmark" /> {saved ? t('saved') : t('saveWarning')}</button>
          </section>

          <div className="result-grid">
            <article className="summary-card">
              <div className="summary-banner">
                <span className="hazard-icon"><Icon name={warning.hazardIcon} /></span>
                <div><small>{t('hazardType')}</small><strong>{displayWarningCopy(warning.hazard)}</strong></div>
                <span className="signal-tag">{t('AI interpretation')}</span>
              </div>
              <div className="detail-grid">
                <div><span className="detail-icon"><Icon name="location" /></span><div><small>{t('affectedAreas')}</small><strong>{displayWarningCopy(warning.areas)}</strong></div></div>
                <div><span className="detail-icon"><Icon name="clock" /></span><div><small>{t('validUntil')}</small><strong>{displayWarningCopy(warning.timing)}</strong></div></div>
              </div>
              <div className="simple-summary">
                <h3>{t('whatMeans')}</h3>
                <p><strong>{displayWarningCopy(warning.summary)}</strong></p>
              </div>
              <div className="instructions">
                <h3>{t('instructions')}</h3>
                <ul>
                  {warning.instructions.map(([title, detail], index) => (
                    <li key={title}><span>{index + 1}</span><p><strong>{displayWarningCopy(title)}</strong> {displayWarningCopy(detail)}</p></li>
                  ))}
                </ul>
              </div>
            </article>

            <aside className="guidance-card">
              <div className="guidance-head"><div><span className="section-kicker">{t('PREPAREDNESS')}</span><h2>{t('stayReady')}</h2></div><button onClick={() => setScreen('guides')}>{t('viewAll')}</button></div>
              <div className="checklist">
                {['Emergency kit ready', 'Family plan prepared', 'Important documents secured', 'Devices fully charged', 'Extra food and water'].map((item, i) => (
                  <label key={item} className={checks[i] ? 'done' : ''}><input type="checkbox" checked={checks[i]} onChange={() => setChecks(checks.map((v, n) => n === i ? !v : v))}/><span className="custom-check"><Icon name="check" /></span>{t(item)}</label>
                ))}
              </div>
              <div className="source-note"><Icon name="shield" /><div><strong>{t('From verified sources')}</strong><small>PAGASA · NDRRMC · Red Cross</small></div></div>
            </aside>
          </div>

          {warning.importantTerms?.length > 0 && (
            <div className="important-terms"><h3>{t('importantTerms')}</h3>{warning.importantTerms.map((item) => <div key={item.term}><strong>{item.term}</strong><p>{item.explanation}</p></div>)}</div>
          )}

          <details className="original-warning">
            <summary>{t('View original submitted announcement')}</summary>
            <pre>{text}</pre>
          </details>
        </main>
      )}

      {screen === 'saved' && (
        <main className="page-main saved-page">
          <button className="back-btn" onClick={goHome}>‹ <span>{t('Back to home')}</span></button>
          <div className="guides-heading"><span className="step-label">{t('YOUR LOCAL STORAGE')}</span><h1>{t('savedTitle')}</h1><p>{t('savedCopy')}</p></div>
          {savedWarnings.length === 0 ? (
            <div className="empty-state"><span><Icon name="bookmark" /></span><h2>{t('noSaved')}</h2><p>{t('noSavedCopy')}</p><button className="primary-btn" onClick={() => setScreen('input')}>{t('interpretWarning')}</button></div>
          ) : (
            <div className="saved-list">{savedWarnings.map((item) => (
              <article className="saved-card" key={item.id}>
                <div><span className="step-label">{t('HISTORICAL')} · {item.language}</span><h2>{item.interpreted?.hazard || t('Saved advisory')}</h2><p>{item.interpreted?.summary || ''}</p><small>{t('Saved')} {new Date(item.submittedAt).toLocaleString()} · {t('Verify whether this warning is still current.')}</small></div>
                <button className="save-btn" onClick={() => { setText(item.original); updateLanguage(item.language); setSource(item.source || ''); setPublicationDate(item.publicationDate || ''); setAiInterpretation(item.interpreted || null); setScreen('result') }}>{t('View')}</button>
                <button className="delete-btn" onClick={() => { if (window.confirm(t('Delete this saved warning?'))) { const updated = savedWarnings.filter((warning) => warning.id !== item.id); setSavedWarnings(updated); localStorage.setItem('alerta-saved-warnings', JSON.stringify(updated)) } }}>{t('Delete')}</button>
              </article>
            ))}</div>
          )}
        </main>
      )}

      {screen === 'settings' && (
        <main className="page-main settings-page">
          <button className="back-btn" onClick={goHome}>‹ <span>{t('Back to home')}</span></button>
          <div className="guides-heading"><span className="step-label">{t('APPLICATION')}</span><h1>{t('settingsTitle')}</h1></div>
          <section className="settings-card">
            <div className="language-setting">
              <span><strong>{t('interfaceLanguage')}</strong><small>{t('interfaceLanguageCopy')}</small></span>
              <select
                className="ui-language-select"
                aria-label={t('interfaceLanguage')}
                onChange={(event) => updateUiLanguage(event.target.value)}
                value={uiLanguage}
              >
                {uiLanguageOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>
            <button onClick={() => showToast(t('Privacy: warning data stays locally stored on this device'))}><span><strong>{t('privacy')}</strong><small>{t('privacyCopy')}</small></span><Icon name="chevron" /></button>
            <button onClick={() => setScreen('about')}><span><strong>{t('about')}</strong><small>{t('aboutCopy')}</small></span><Icon name="chevron" /></button>
            <button className="danger-setting" onClick={() => { if (window.confirm(t('Clear all saved warnings and app data?'))) { localStorage.removeItem('alerta-saved-warnings'); localStorage.removeItem('alerta-language'); localStorage.removeItem('alerta-interpretation-language'); localStorage.removeItem('alerta-ui-language'); Object.keys(localStorage).filter((key) => key.startsWith('alerta-ui-translations-v1:')).forEach((key) => localStorage.removeItem(key)); setSavedWarnings([]); updateUiLanguage('English'); updateLanguage('English'); showToast(t('Local app data cleared')) } }}><span><strong>{t('clearData')}</strong><small>{t('clearDataCopy')}</small></span><Icon name="chevron" /></button>
          </section>
        </main>
      )}

      {screen === 'about' && (
        <main className="page-main about-page">
          <button className="back-btn" onClick={() => setScreen('settings')}>‹ <span>{t('Back to settings')}</span></button>
          <section className="about-card"><span className="welcome-mark"><Icon name="shield" /></span><h1>{t('About ALERTA')}</h1><p>{t('ALERTA is a cross-platform disaster-warning interpretation and preparedness assistant. It helps users understand submitted announcements and connect with curated preparedness information.')}</p><h2>{t('Important limitations')}</h2><ul><li>{t('ALERTA does not issue live official alerts.')}</li><li>{t('Local rules and government instructions take priority.')}</li><li>{t('AI-generated simplifications should be compared with the original warning.')}</li><li>{t('No location is declared safe by the application.')}</li><li>{t('On-demand translations can contain errors. Verify critical instructions with the original official source.')}</li></ul><h2>{t('Recognized sources')}</h2><p>{t('PAGASA, NDRRMC, Philippine Red Cross, and relevant local government offices. General guides require local verification before use.')}</p></section>
        </main>
      )}

      {screen === 'guides' && (
        <main className="page-main guides-page">
          <button className="back-btn" onClick={goHome}>‹ <span>{t('Back to home')}</span></button>
          <div className="guides-heading"><span className="step-label">{t('PREPAREDNESS GUIDES')}</span><h1>{t('Be ready before disaster strikes')}</h1><p>{t('Simple, verified actions for your safety.')}</p></div>
          <div className="guide-grid">
            {[
              ['♨', 'Before a storm', 'Prepare your home and emergency supplies', 'orange'],
              ['⌂', 'During an evacuation', 'Know where to go and what to bring', 'blue'],
              ['❤', 'First aid essentials', 'Basic care for injuries and emergencies', 'green'],
              ['☎', 'Emergency contacts', 'Important numbers to keep on hand', 'purple']
            ].map(([symbol, title, copy, color]) => (
              <button className="guide-card" key={title} onClick={() => { setSelectedGuide(title); setScreen('guide-detail') }}><span className={`guide-icon ${color}`}>{symbol}</span><h3>{t(title)}</h3><p>{t(copy)}</p><span>{t('Open guide')} <Icon name="chevron" /></span></button>
            ))}
          </div>
        </main>
      )}

      {screen === 'guide-detail' && selectedGuide && (
        <main className="page-main guide-detail-page">
          <button className="back-btn" onClick={() => setScreen('guides')}>‹ <span>{t('Back to guides')}</span></button>
          <section className="guide-detail-card">
            <div className="guide-detail-header">
              <span className={`guide-icon ${guideDetails[selectedGuide].color}`}>{guideDetails[selectedGuide].symbol}</span>
              <div><span className="step-label">{t('VERIFIED PREPAREDNESS GUIDE')}</span><h1>{t(selectedGuide)}</h1></div>
            </div>
            <div className="guide-detail-progress">
              <span>{t('Preparation steps')}</span>
              <strong>{guideDetails[selectedGuide].steps.filter((_, i) => guideChecks[`${selectedGuide}-${i}`]).length} / {guideDetails[selectedGuide].steps.length} {t('complete')}</strong>
            </div>
            <div className="guide-steps">
              {guideDetails[selectedGuide].steps.map(([title, detail], index) => {
                const key = `${selectedGuide}-${index}`
                return (
                  <label className={`guide-step ${guideChecks[key] ? 'done' : ''}`} key={title}>
                    <input type="checkbox" checked={!!guideChecks[key]} onChange={() => setGuideChecks((current) => ({ ...current, [key]: !current[key] }))} />
                    <span className="guide-step-number">{guideChecks[key] ? '✓' : index + 1}</span>
                    <span className="guide-step-copy"><strong>{t(title)}</strong><small>{t(detail)}</small></span>
                    <span className={`guide-step-visual ${guideDetails[selectedGuide].color}`}>
                      <GuideStepIllustration scene={guideIllustrationScenes[selectedGuide][index]} />
                    </span>
                  </label>
                )
              })}
            </div>
            <div className="guide-source"><Icon name="shield" /><div><strong>{t('Verified information')}</strong><small>{guideDetails[selectedGuide].source}</small></div></div>
          </section>
        </main>
      )}

      {screen === 'welcome' && (
        <main className="welcome-page">
          <section className="welcome-card">
            <span className="welcome-mark"><Icon name="shield" /></span>
            <span className="step-label">{t('welcomeLabel')}</span>
            <h1>{t('welcomeTitle1')}<br/>{t('welcomeTitle2')}</h1>
            <p>{t('welcomeCopy')}</p>
            <div className="welcome-capabilities">
              <div><Icon name="text" /><span><strong>{t('welcomeUnderstand')}</strong><small>{t('welcomeUnderstandCopy')}</small></span></div>
              <div><Icon name="search" /><span><strong>{t('welcomeTranslate')}</strong><small>{t('welcomeTranslateCopy')}</small></span></div>
              <div><Icon name="kit" /><span><strong>{t('welcomePrepare')}</strong><small>{t('welcomePrepareCopy')}</small></span></div>
            </div>
            <p className="welcome-limit">{t('welcomeLimit')}</p>
            <button className="primary-btn" onClick={() => { localStorage.setItem('alerta-onboarded', 'true'); setScreen('home') }}>{t('continue')} <Icon name="arrow" /></button>
          </section>
        </main>
      )}

      {screen !== 'welcome' && (
        <nav className="mobile-nav" aria-label={t('Mobile navigation')}>
          <button className={screen === 'home' ? 'active' : ''} onClick={goHome}><Icon name="home" /><span>{t('home')}</span></button>
          <button className={screen === 'guides' || screen === 'guide-detail' ? 'active' : ''} onClick={() => setScreen('guides')}><Icon name="kit" /><span>{t('guides')}</span></button>
          <button className="mobile-alert" onClick={() => setScreen('input')} aria-label={t('Interpret warning')}><Icon name="warning" /></button>
          <button className={screen === 'saved' ? 'active' : ''} onClick={() => setScreen('saved')}><Icon name="bookmark" /><span>{t('saved')}</span></button>
          <button className={screen === 'profile' || screen === 'settings' || screen === 'about' ? 'active' : ''} onClick={() => setScreen('profile')}><Icon name="menu" /><span>{t('menu')}</span></button>
        </nav>
      )}

      <div className="app-bg"></div>

      {screen === 'profile' && (
        <main className="page-main profile-page">
          <button className="back-btn" onClick={goHome}>‹ <span>{t('Back to home')}</span></button>
          <section className="profile-card">
            <div className="profile-hero">
              <span className="profile-avatar-large"><Icon name="shield" /></span>
              <div><span className="step-label">{t('OPEN ACCESS')}</span><h1>{t('ALERTA Menu')}</h1><p>{t('No account or sign-in required')}</p></div>
            </div>
            <div className="profile-stats">
              <div><strong>{savedWarnings.length}</strong><span>{t('Saved warnings')}</span></div>
              <div><strong>{Object.values(guideChecks).filter(Boolean).length}</strong><span>{t('Guide tasks done')}</span></div>
            </div>
            <div className="profile-actions">
              <button onClick={() => setScreen('saved')}><Icon name="bookmark" /><span><strong>{t('Saved warnings')}</strong><small>{t('Review warnings stored on this device')}</small></span></button>
              <button onClick={() => setScreen('guides')}><Icon name="kit" /><span><strong>{t('Preparedness guides')}</strong><small>{t('Browse hazard safety information')}</small></span></button>
              <button onClick={() => setScreen('settings')}><Icon name="menu" /><span><strong>{t('Settings')}</strong><small>{t('Language, privacy, and app data')}</small></span></button>
              <button onClick={() => setScreen('about')}><Icon name="shield" /><span><strong>{t('About ALERTA')}</strong><small>{t('Purpose and information sources')}</small></span></button>
            </div>
          </section>
        </main>
      )}
    </div>
  )
}

export default App
