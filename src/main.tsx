import React from 'react'
import './styles/fonts.css'
import './styles/global.css'
import './styles/interactions.css'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import App from './App.jsx'
import { PublicApp } from './PublicApp.jsx'
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx'
import * as Sentry from '@sentry/react'
import { installGlobalErrorHandlers, initObservability } from './lib/observability/observability.js'
import { createSentrySink } from './lib/observability/sentrySink.js'
import { markNativeFeel } from './lib/ui/nativeFeel.js'
import { isAppContext, getRuntimeContext } from './lib/ui/runtimeContext.js'
import { isAppZone, toAppPath, APP_BASE } from './lib/ui/appZone.js'
import { isCookingNow } from './lib/cookSession/cookProgressStore.js'
import { registerSW } from 'virtual:pwa-register'

// Sentry, en prod seulement et si le DSN est fourni (variable Vercel) : le dev
// local et les builds sans DSN restent muets. Erreurs uniquement (ni tracing ni
// replay), aucune donnée personnelle collectée d'office (`dataCollection`, qui remplace
// `sendDefaultPii` depuis Sentry v11 et collecte TOUT par défaut), utilisateur
// réduit à son uid par le sink. Les filets globaux de Sentry sont retirés : les
// nôtres (ci-dessous) passent déjà par la couture, sans double remontée.
const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN
if (import.meta.env.PROD && SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    release: `cardamome@${__APP_VERSION__}`,
    environment: 'production',
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
    // Envois relayés par notre domaine (réécriture /monitoring dans vercel.json) :
    // même origine, donc ni CORS ni bloqueurs de pub/pistage (Firefox, uBlock)
    // qui coupent les appels directs à sentry.io. L'app Android (origine
    // https://localhost) vise l'URL absolue du site.
    tunnel: Capacitor.isNativePlatform() ? 'https://cardamome.studio/monitoring' : '/monitoring',
    integrations: defaults => defaults.filter(i => i.name !== 'GlobalHandlers'),
    initialScope: { tags: { platform: Capacitor.isNativePlatform() ? 'android' : 'web' } },
  })
  initObservability(createSentrySink(Sentry))
}

// Filets globaux : erreurs non catchées + rejets de promesse non gérés, remontés
// via la couture d'observabilité (voir observability.ts).
installGlobalErrorHandlers()

// Feel « app native » (pas de sélection de texte / callout) : posé sur <html> avant
// le rendu, dans la coquille Capacitor comme en PWA installée. Le WebView Capacitor
// ne rapporte pas `display-mode: standalone`, d'où la détection combinée ici.
markNativeFeel(
  document.documentElement,
  Capacitor.isNativePlatform(),
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true,
)

// Marqueur plateforme : coquille Capacitor (Android natif) UNIQUEMENT, distinct du
// feel natif ci-dessus (qui couvre aussi la PWA standalone). L'app native possède
// toute la hauteur de l'écran → la tab bar peut descendre au ras du bas (cf. la
// variable --tab-pad-b dans global.css), ce que la PWA ne permet pas proprement.
document.documentElement.classList.toggle('is-capacitor', Capacitor.isNativePlatform())

// Une nouvelle version recharge la page. Jamais en pleine recette : on attend alors que
// le pas à pas soit quitté et l'app hors de l'écran.
registerSW({
  immediate: true,
  onNeedReload: () => {
    if (!isCookingNow()) { window.location.reload(); return }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && !isCookingNow()) window.location.reload()
    })
  },
})

// Police manuscrite des étiquettes du Stock : sans préchargement, elle n'est
// téléchargée qu'à la première visite de la page, puis permute (relayout et
// repeinture de tout le mur en pleine transition). On la chauffe au repos.
const warmHandFont = () => document.fonts?.load?.('700 15px Caveat')?.catch(() => {})
if ('requestIdleCallback' in window) window.requestIdleCallback(warmHandFont, { timeout: 4000 })
else setTimeout(warmHandFont, 2000)

// Deux zones d'URL (cf. lib/ui/appZone.ts) : la vitrine PUBLIQUE à la racine (/,
// /legal, /discover) et l'APPLICATION sous /app. On décide au boot, avant de monter
// le routeur. En zone app, on garantit le préfixe /app (Capacitor démarre à la
// racine, une PWA déjà installée sur un ancien start_url /home aussi) : le routeur
// est alors monté avec basename="/app", ce qui retire /app de location.pathname et
// laisse TOUT le code interne de l'app (parsing + navigate) inchangé.
const appZone = isAppZone(window.location.pathname, isAppContext(getRuntimeContext()))
if (appZone) {
    const normalized = toAppPath(window.location.pathname)
    if (normalized !== window.location.pathname) {
        window.history.replaceState(null, '', normalized + window.location.search + window.location.hash)
    }
}

const root = document.getElementById('app')
if (!root) throw new Error('Élément #app introuvable dans index.html')

ReactDOM.createRoot(root).render(
    <React.StrictMode>
        <ErrorBoundary homeHref={appZone ? APP_BASE : '/'}>
            <BrowserRouter basename={appZone ? APP_BASE : undefined}>
                {appZone ? <App /> : <PublicApp />}
            </BrowserRouter>
        </ErrorBoundary>
    </React.StrictMode>
)

// Splash d'ouverture (logo + onde, cf. index.html) : on le garde affiché jusqu'à ce
// que l'app soit prête à peindre son PREMIER écran réel (auth résolue), pas juste
// montée. Sinon on masquait le splash sur un simple minuteur et on passait le relais
// à un SECOND indicateur (la gousse de l'écran de chargement React), peint plus tard,
// à un instant où les insets edge-to-edge ne sont pas encore stabilisés : les deux
// gousses ne tombaient pas au même centre vertical, d'où le saut (flicker) au relais.
// Une seule gousse (celle du splash), continue et immobile, jusqu'au vrai contenu.
// `__releaseBootSplash` est appelé par l'app quand l'auth est connue (cf. App.jsx) ;
// un temps minimum garantit que l'animation reste perçue même si l'auth est instantanée.
const SPLASH_MIN_MS = 550
const splashStart = performance.now()
let splashReleased = false
window.__releaseBootSplash = function () {
    if (splashReleased) return
    splashReleased = true
    const wait = Math.max(0, SPLASH_MIN_MS - (performance.now() - splashStart))
    setTimeout(() => window.__hideBootSplash?.(), wait)
}
// Vitrine publique : pas de phase d'auth ni de relais de gousse, on relâche dès le
// montage (le splash n'existe de toute façon que sur la coquille app).
if (!appZone) requestAnimationFrame(() => window.__releaseBootSplash?.())
