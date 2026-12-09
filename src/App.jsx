import { useEffect, useState } from 'react'
import './App.css'
import Tesseract from 'tesseract.js'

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
  'Emergency contacts': { symbol: '☎', color: 'purple', source: 'NDRRMC · Red Cross · Local LGU', steps: [['Save emergency numbers','Store police, fire, medical, disaster-office, and local hotline numbers.'],['Save family contacts','Include relatives in different locations and an out-of-area contact.'],['Record shelter details','Write down the nearest evacuation center and local emergency office.'],['Keep a printed copy','Store an offline list in your emergency kit.']] }
}

function Icon({ name, className = '' }) {
  return <span className={`icon ${className}`} aria-hidden="true">{icons[name]}</span>
}

function App() {
  const [screen, setScreen] = useState(() => localStorage.getItem('alerta-onboarded') === 'true' ? 'home' : 'welcome')
  const [inputTab, setInputTab] = useState('text')
  const [text, setText] = useState(warningText)
  const [language, setLanguage] = useState(() => localStorage.getItem('alerta-language') || 'English')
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
        const configuredApi = import.meta.env.VITE_AI_API_URL
        const apiCandidates = [
          ...(configuredApi ? [configuredApi] : []),
          'http://10.0.2.2:8787/api/interpret',
          'http://192.168.86.30:8787/api/interpret',
          '/api/interpret'
        ].filter((url, index, urls) => urls.indexOf(url) === index)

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
  }, [screen, inputTab, imageFile, text, language, source, publicationDate])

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

  useEffect(() => {
    const handleInstall = (event) => {
      event.preventEvent?.()
      event.preventDefault()
      setInstallPrompt(event)
    }
    window.addEventListener('beforeinstallprompt', handleInstall)
    return () => window.removeEventListener('beforeinstallprompt', handleInstall)
  }, [])

  const installApp = async () => {
    if (!installPrompt) {
      showToast('Use your browser menu and choose Install app')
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
      showToast('Removed from saved warnings')
      return
    }
    const item = { id: Date.now(), original: text, interpreted: warning, language, source, publicationDate, submittedAt: new Date().toISOString() }
    const updated = [item, ...savedWarnings]
    setSavedWarnings(updated)
    localStorage.setItem('alerta-saved-warnings', JSON.stringify(updated))
    showToast('Warning saved locally')
  }

  const saved = savedWarnings.some((item) => item.original === text)

  return (
    <div className="app-shell">
      {toast && <div className="toast"><Icon name="check" /> {toast}</div>}

      <header className="topbar">
        <button className="brand" onClick={goHome} aria-label="ALERTA home">
          <span className="brand-mark"><Icon name="shield" /></span>
          <span>ALERTA</span>
        </button>
        {screen !== 'welcome' && (
          <nav className="topnav" aria-label="Main navigation">
            <button className={screen === 'home' ? 'active' : ''} onClick={goHome}>Home</button>
            <button onClick={() => setScreen('guides')}>Guides</button>
            <button onClick={() => showToast('All warnings are up to date')}>Warnings</button>
            <button onClick={() => setScreen('saved')}>Saved</button>
            <button onClick={() => setScreen('settings')}>Settings</button>
          </nav>
        )}
        <div className="top-actions">
          <button className="icon-btn" onClick={() => showToast('No new notifications')} aria-label="Notifications"><Icon name="bell" /></button>
          <button className="profile" onClick={() => setScreen('profile')} aria-label="Open app menu">A</button>
          <button className="install-btn" onClick={installApp}>Install app</button>
        </div>
      </header>

      {screen === 'home' && (
        <main className="home-main">
          <section className="hero-section">
            <div className="hero-copy">
              <div className="eyebrow"><span className="live-dot"></span> Disaster information, made clear</div>
              <h1>Know what’s happening.<br/><span>Be ready for what’s next.</span></h1>
              <p>Understand official warnings and get practical steps to keep yourself and your community safe.</p>
              <div className="hero-actions">
                <button className="primary-btn" onClick={() => setScreen('input')}><Icon name="flash" /> Interpret a warning</button>
                <button className="secondary-btn" onClick={() => setScreen('guides')}>Explore guides <Icon name="arrow" /></button>
              </div>
            </div>

            <div className="warning-preview">
              <div className="preview-top">
                <div className="status-pill"><span></span> Informational example</div>
                <button aria-label="Bookmark"><Icon name="bookmark" /></button>
              </div>
              <div className="storm-icon"><Icon name={warning.hazardIcon} /></div>
              <div className="preview-title">
                <span>{warning.hazard}</span>
                <strong>{warning.summary}</strong>
              </div>
              <div className="preview-meta">
                <span><Icon name="location" /> {warning.areas}</span>
                <span><Icon name="clock" /> {warning.timing}</span>
              </div>
              <button className="preview-link" onClick={() => setScreen('result')}>View simplified warning <Icon name="chevron" /></button>
            </div>
          </section>

          <section className="quick-section">
            <div className="section-heading"><div><span className="section-kicker">QUICK ACTIONS</span><h2>What do you need today?</h2></div></div>
            <div className="action-grid">
              <button className="action-card" onClick={() => setScreen('input')}>
                <span className="action-icon orange"><Icon name="text" /></span>
                <span><strong>Interpret a warning</strong><small>Paste text or upload an image</small></span>
                <Icon name="chevron" />
              </button>
              <button className="action-card" onClick={() => setScreen('guides')}>
                <span className="action-icon blue"><Icon name="kit" /></span>
                <span><strong>Prepare for emergencies</strong><small>Checklists and safety guides</small></span>
                <Icon name="chevron" />
              </button>
              <button className="action-card" onClick={() => setScreen('saved')}>
                <span className="action-icon green"><Icon name="bookmark" /></span>
                <span><strong>Review saved items</strong><small>{savedWarnings.length} saved warning{savedWarnings.length === 1 ? '' : 's'}</small></span>
                <Icon name="chevron" />
              </button>
            </div>
          </section>

          <section className="category-section">
            <div className="category-heading"><div><span className="section-kicker">HAZARD TYPES</span><h2>Explore preparedness</h2></div><small>Informational only — not live alerts</small></div>
            <div className="category-grid">
              {[
                ['≋', 'Typhoon'], ['≈', 'Flood'], ['⌁', 'Earthquake'], ['♨', 'Volcano'],
                ['⌄', 'Landslide'], ['◒', 'Tsunami'], ['☀', 'Extreme heat']
              ].map(([symbol, title]) => (
                <button key={title} onClick={() => { setText(''); setInputTab('text'); setScreen('input'); showToast(`${title} selected`) }}><span>{symbol}</span><strong>{title}</strong></button>
              ))}
            </div>
          </section>
        </main>
      )}

      {screen === 'input' && (
        <main className="page-main">
          <button className="back-btn" onClick={goHome}>‹ <span>Back to home</span></button>
          <section className="input-layout">
            <div className="page-heading">
              <span className="step-label">STEP 1 OF 3</span>
              <h1>Submit an official warning</h1>
              <p>Add the announcement you want ALERTA to simplify and explain.</p>
            </div>
            <div className="input-card">
              <div className="tab-list">
                <button className={inputTab === 'text' ? 'active' : ''} onClick={() => setInputTab('text')}><Icon name="text" /> Paste text</button>
                <button className={inputTab === 'image' ? 'active' : ''} onClick={() => setInputTab('image')}><Icon name="upload" /> Upload image</button>
              </div>
              {inputTab === 'text' ? (
                <textarea value={text} onChange={(e) => setText(e.target.value)} aria-label="Official warning text" />
              ) : (
                <label className="upload-zone">
                  <input type="file" accept="image/png,image/jpeg" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (!['image/png','image/jpeg'].includes(file.type)) { setFormError('Please upload a PNG or JPG image.'); return } if (file.size > 10 * 1024 * 1024) { setFormError('Image must be 10 MB or smaller.'); return } setFormError(''); setImageFile(file); showToast(`${file.name} added`) }} />
                  {imageFile && <div className="image-preview"><img src={URL.createObjectURL(imageFile)} alt="Uploaded warning preview" /><button type="button" onClick={(event) => { event.preventDefault(); setImageFile(null); setText('') }}>Remove</button></div>}
                  <span className="upload-icon"><Icon name="upload" /></span>
                  <strong>Upload a warning image</strong>
                  <small>PNG or JPG · Maximum 10 MB</small>
                  <span className="choose-btn">Choose file</span>
                </label>
              )}
              {formError && <div className="form-error" role="alert">{formError}</div>}
              <div className="warning-meta-fields">
                <label>Issuing authority or source
                  <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="Example: PAGASA, NDRRMC, local authority" />
                </label>
                <label>Publication date
                  <input type="date" value={publicationDate} onChange={(e) => setPublicationDate(e.target.value)} />
                </label>
              </div>
              <div className="input-footer">
                <label>Translate to
                  <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option>English</option><option>Filipino</option><option>Cebuano</option><option>Spanish</option>
                  </select>
                </label>
                <button className="primary-btn" onClick={() => { if (inputTab === 'text' && !text.trim()) { setFormError('Paste the official warning text before interpreting.') ; return } if (inputTab === 'image' && !imageFile) { setFormError('Upload an announcement image before interpreting.'); return } setFormError(''); setProcessingProgress(18); setScreen('processing') }}>Interpret warning <Icon name="arrow" /></button>
              </div>
            </div>
          </section>
        </main>
      )}

      {screen === 'processing' && (
        <main className="processing-main">
          <div className="processing-card">
            <div className="processing-orbit"><Icon name="shield" /></div>
            <h1>Understanding your warning</h1>
            <p>ALERTA is simplifying the message and organizing the key details.</p>
            <div className="progress-track"><span style={{ width: `${processingProgress}%` }}></span></div>
          </div>
          {interpretationError && <div className="processing-error" role="alert"><strong>Could not interpret this warning</strong><p>{interpretationError}</p><button className="secondary-btn" onClick={() => setScreen('input')}>Edit submission</button><button className="primary-btn" onClick={() => { setProcessingProgress(18); setRetryKey((value) => value + 1) }}>Retry</button></div>}
          <button className="secondary-btn processing-cancel" onClick={() => setScreen('input')}>Cancel processing</button>
        </main>
      )}

      {screen === 'result' && (
        <main className="page-main result-page">
          <button className="back-btn" onClick={goHome}>‹ <span>Back to home</span></button>
          <section className="result-heading">
            <div>
              <span className="step-label">INTERPRETED WARNING</span>
              <h1>{warning.hazard} Warning</h1>
              <p><span className="verified"><Icon name="check" /> AI-generated interpretation · verify with the issuing authority</span></p>
            </div>
            <button className={saved ? 'save-btn saved' : 'save-btn'} onClick={saveCurrentWarning}><Icon name="bookmark" /> {saved ? 'Saved' : 'Save warning'}</button>
          </section>

          <div className="result-grid">
            <article className="summary-card">
              <div className="summary-banner">
                <span className="hazard-icon"><Icon name={warning.hazardIcon} /></span>
                <div><small>HAZARD TYPE</small><strong>{warning.hazard}</strong></div>
                <span className="signal-tag">AI interpretation</span>
              </div>
              <div className="detail-grid">
                <div><span className="detail-icon"><Icon name="location" /></span><div><small>AFFECTED AREAS</small><strong>{warning.areas}</strong></div></div>
                <div><span className="detail-icon"><Icon name="clock" /></span><div><small>VALID UNTIL</small><strong>{warning.timing}</strong></div></div>
              </div>
              <div className="simple-summary">
                <h3>What this means</h3>
                <p><strong>{warning.summary}</strong></p>
              </div>
              <div className="instructions">
                <h3>Important instructions</h3>
                <ul>
                  {warning.instructions.map(([title, detail], index) => (
                    <li key={title}><span>{index + 1}</span><p><strong>{title}</strong> {detail}</p></li>
                  ))}
                </ul>
              </div>
            </article>

            <aside className="guidance-card">
              <div className="guidance-head"><div><span className="section-kicker">PREPAREDNESS</span><h2>Stay ready</h2></div><button onClick={() => setScreen('guides')}>View all</button></div>
              <div className="checklist">
                {['Emergency kit ready', 'Family plan prepared', 'Important documents secured', 'Devices fully charged', 'Extra food and water'].map((item, i) => (
                  <label key={item} className={checks[i] ? 'done' : ''}><input type="checkbox" checked={checks[i]} onChange={() => setChecks(checks.map((v, n) => n === i ? !v : v))}/><span className="custom-check"><Icon name="check" /></span>{item}</label>
                ))}
              </div>
              <div className="source-note"><Icon name="shield" /><div><strong>From verified sources</strong><small>PAGASA · NDRRMC · Red Cross</small></div></div>
            </aside>
          </div>

          {warning.importantTerms?.length > 0 && (
            <div className="important-terms"><h3>Important terms</h3>{warning.importantTerms.map((item) => <div key={item.term}><strong>{item.term}</strong><p>{item.explanation}</p></div>)}</div>
          )}

          <details className="original-warning">
            <summary>View original submitted announcement</summary>
            <pre>{text}</pre>
          </details>
        </main>
      )}

      {screen === 'saved' && (
        <main className="page-main saved-page">
          <button className="back-btn" onClick={goHome}>‹ <span>Back to home</span></button>
          <div className="guides-heading"><span className="step-label">YOUR LOCAL STORAGE</span><h1>Saved warnings</h1><p>Previously submitted warnings are shown as historical records.</p></div>
          {savedWarnings.length === 0 ? (
            <div className="empty-state"><span><Icon name="bookmark" /></span><h2>No saved warnings</h2><p>Interpret a warning, then select “Save warning” to keep it on this device.</p><button className="primary-btn" onClick={() => setScreen('input')}>Interpret a warning</button></div>
          ) : (
            <div className="saved-list">{savedWarnings.map((item) => (
              <article className="saved-card" key={item.id}>
                <div><span className="step-label">HISTORICAL · {item.language}</span><h2>{item.interpreted?.hazard || 'Saved advisory'}</h2><p>{item.interpreted?.summary}</p><small>Saved {new Date(item.submittedAt).toLocaleString()} · Verify whether this warning is still current.</small></div>
                <button className="save-btn" onClick={() => { setText(item.original); setLanguage(item.language); setSource(item.source || ''); setPublicationDate(item.publicationDate || ''); setScreen('result') }}>View</button>
                <button className="delete-btn" onClick={() => { if (window.confirm('Delete this saved warning?')) { const updated = savedWarnings.filter((warning) => warning.id !== item.id); setSavedWarnings(updated); localStorage.setItem('alerta-saved-warnings', JSON.stringify(updated)) } }}>Delete</button>
              </article>
            ))}</div>
          )}
        </main>
      )}

      {screen === 'settings' && (
        <main className="page-main settings-page">
          <button className="back-btn" onClick={goHome}>‹ <span>Back to home</span></button>
          <div className="guides-heading"><span className="step-label">APPLICATION</span><h1>Settings</h1></div>
          <section className="settings-card">
            <label><span><strong>Preferred language</strong><small>Used for future interpretation selections</small></span><select value={language} onChange={(e) => { setLanguage(e.target.value); localStorage.setItem('alerta-language', e.target.value) }}><option>English</option><option>Filipino</option><option>Cebuano</option><option>Spanish</option></select></label>
            <button onClick={() => showToast('Privacy: warning data stays locally stored on this device')}><span><strong>Privacy</strong><small>Local storage and submitted information</small></span><Icon name="chevron" /></button>
            <button onClick={() => setScreen('about')}><span><strong>About ALERTA</strong><small>Purpose, limitations, and sources</small></span><Icon name="chevron" /></button>
            <button className="danger-setting" onClick={() => { if (window.confirm('Clear all saved warnings and app data?')) { localStorage.removeItem('alerta-saved-warnings'); localStorage.removeItem('alerta-language'); setSavedWarnings([]); setLanguage('English'); showToast('Local app data cleared') } }}><span><strong>Clear local data</strong><small>Delete saved warnings and preferences</small></span><Icon name="chevron" /></button>
          </section>
        </main>
      )}

      {screen === 'about' && (
        <main className="page-main about-page">
          <button className="back-btn" onClick={() => setScreen('settings')}>‹ <span>Back to settings</span></button>
          <section className="about-card"><span className="welcome-mark"><Icon name="shield" /></span><h1>About ALERTA</h1><p>ALERTA is a cross-platform disaster-warning interpretation and preparedness assistant. It helps users understand submitted announcements and connect with curated preparedness information.</p><h2>Important limitations</h2><ul><li>ALERTA does not issue live official alerts.</li><li>Local rules and government instructions take priority.</li><li>AI-generated simplifications should be compared with the original warning.</li><li>No location is declared safe by the application.</li></ul><h2>Recognized sources</h2><p>PAGASA, NDRRMC, Philippine Red Cross, and relevant local government offices. General guides require local verification before use.</p></section>
        </main>
      )}

      {screen === 'guides' && (
        <main className="page-main guides-page">
          <button className="back-btn" onClick={goHome}>‹ <span>Back to home</span></button>
          <div className="guides-heading"><span className="step-label">PREPAREDNESS GUIDES</span><h1>Be ready before disaster strikes</h1><p>Simple, verified actions for your safety.</p></div>
          <div className="guide-grid">
            {[
              ['♨', 'Before a storm', 'Prepare your home and emergency supplies', 'orange'],
              ['⌂', 'During an evacuation', 'Know where to go and what to bring', 'blue'],
              ['❤', 'First aid essentials', 'Basic care for injuries and emergencies', 'green'],
              ['☎', 'Emergency contacts', 'Important numbers to keep on hand', 'purple']
            ].map(([symbol, title, copy, color]) => (
              <button className="guide-card" key={title} onClick={() => { setSelectedGuide(title); setScreen('guide-detail') }}><span className={`guide-icon ${color}`}>{symbol}</span><h3>{title}</h3><p>{copy}</p><span>Open guide <Icon name="chevron" /></span></button>
            ))}
          </div>
        </main>
      )}

      {screen === 'guide-detail' && selectedGuide && (
        <main className="page-main guide-detail-page">
          <button className="back-btn" onClick={() => setScreen('guides')}>‹ <span>Back to guides</span></button>
          <section className="guide-detail-card">
            <div className="guide-detail-header">
              <span className={`guide-icon ${guideDetails[selectedGuide].color}`}>{guideDetails[selectedGuide].symbol}</span>
              <div><span className="step-label">VERIFIED PREPAREDNESS GUIDE</span><h1>{selectedGuide}</h1></div>
            </div>
            <div className="guide-detail-progress">
              <span>Preparation steps</span>
              <strong>{guideDetails[selectedGuide].steps.filter((_, i) => guideChecks[`${selectedGuide}-${i}`]).length} / {guideDetails[selectedGuide].steps.length} complete</strong>
            </div>
            <div className="guide-steps">
              {guideDetails[selectedGuide].steps.map(([title, detail], index) => {
                const key = `${selectedGuide}-${index}`
                return (
                  <label className={`guide-step ${guideChecks[key] ? 'done' : ''}`} key={title}>
                    <input type="checkbox" checked={!!guideChecks[key]} onChange={() => setGuideChecks((current) => ({ ...current, [key]: !current[key] }))} />
                    <span className="guide-step-number">{guideChecks[key] ? '✓' : index + 1}</span>
                    <span><strong>{title}</strong><small>{detail}</small></span>
                  </label>
                )
              })}
            </div>
            <div className="guide-source"><Icon name="shield" /><div><strong>Verified information</strong><small>{guideDetails[selectedGuide].source}</small></div></div>
          </section>
        </main>
      )}

      {screen === 'welcome' && (
        <main className="welcome-page">
          <section className="welcome-card">
            <span className="welcome-mark"><Icon name="shield" /></span>
            <span className="step-label">WELCOME TO ALERTA</span>
            <h1>Understand warnings.<br/>Prepare with confidence.</h1>
            <p>ALERTA helps you simplify submitted disaster announcements, review important details, and access preparedness guidance.</p>
            <div className="welcome-capabilities">
              <div><Icon name="text" /><span><strong>Understand warnings</strong><small>Review key details in clear language</small></span></div>
              <div><Icon name="search" /><span><strong>Translate announcements</strong><small>Choose a preferred supported language</small></span></div>
              <div><Icon name="kit" /><span><strong>Prepare safely</strong><small>Use practical, sourced preparedness guides</small></span></div>
            </div>
            <p className="welcome-limit">ALERTA does not issue live alerts or replace disaster authorities. Always verify an announcement with recognized local and government sources.</p>
            <button className="primary-btn" onClick={() => { localStorage.setItem('alerta-onboarded', 'true'); setScreen('home') }}>Continue to ALERTA <Icon name="arrow" /></button>
          </section>
        </main>
      )}

      {screen !== 'welcome' && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <button className={screen === 'home' ? 'active' : ''} onClick={goHome}><Icon name="home" /><span>Home</span></button>
          <button className={screen === 'guides' || screen === 'guide-detail' ? 'active' : ''} onClick={() => setScreen('guides')}><Icon name="kit" /><span>Guides</span></button>
          <button className="mobile-alert" onClick={() => setScreen('input')} aria-label="Interpret warning"><Icon name="warning" /></button>
          <button className={screen === 'saved' ? 'active' : ''} onClick={() => setScreen('saved')}><Icon name="bookmark" /><span>Saved</span></button>
          <button className={screen === 'profile' || screen === 'settings' || screen === 'about' ? 'active' : ''} onClick={() => setScreen('profile')}><Icon name="menu" /><span>Menu</span></button>
        </nav>
      )}

      <div className="app-bg"></div>

      {screen === 'profile' && (
        <main className="page-main profile-page">
          <button className="back-btn" onClick={goHome}>‹ <span>Back to home</span></button>
          <section className="profile-card">
            <div className="profile-hero">
              <span className="profile-avatar-large"><Icon name="shield" /></span>
              <div><span className="step-label">OPEN ACCESS</span><h1>ALERTA Menu</h1><p>No account or sign-in required</p></div>
            </div>
            <div className="profile-stats">
              <div><strong>{savedWarnings.length}</strong><span>Saved warnings</span></div>
              <div><strong>{Object.values(guideChecks).filter(Boolean).length}</strong><span>Guide tasks done</span></div>
            </div>
            <div className="profile-actions">
              <button onClick={() => setScreen('saved')}><Icon name="bookmark" /><span><strong>Saved warnings</strong><small>Review warnings stored on this device</small></span></button>
              <button onClick={() => setScreen('guides')}><Icon name="kit" /><span><strong>Preparedness guides</strong><small>Browse hazard safety information</small></span></button>
              <button onClick={() => setScreen('settings')}><Icon name="menu" /><span><strong>Settings</strong><small>Language, privacy, and app data</small></span></button>
              <button onClick={() => setScreen('about')}><Icon name="shield" /><span><strong>About ALERTA</strong><small>Purpose and information sources</small></span></button>
            </div>
          </section>
        </main>
      )}
    </div>
  )
}

export default App
