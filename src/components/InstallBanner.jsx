import React, { useEffect, useState } from 'react'
import { isInstallDismissed, dismissInstallBanner } from '../utils/storage.js'

const isIos = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent)
const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true

// Prompts the user to install the PWA. Android/Chrome supports a native
// `beforeinstallprompt` flow; iOS/Safari has no such API, so we fall back to
// showing manual "Share -> Add to Home Screen" instructions there instead.
export default function InstallBanner() {
  const [visible, setVisible] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showIosHelp, setShowIosHelp] = useState(false)

  useEffect(() => {
    if (isInstallDismissed() || isStandalone()) return
    const timer = setTimeout(() => setVisible(true), 4000)

    function onBeforeInstall(e) {
      e.preventDefault()
      setDeferredPrompt(e)
      setVisible(true)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
    }
  }, [])

  if (!visible) return null

  function handleDismiss() {
    dismissInstallBanner()
    setVisible(false)
  }

  async function handleInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      await deferredPrompt.userChoice
      setDeferredPrompt(null)
      handleDismiss()
    } else if (isIos()) {
      setShowIosHelp(true)
    } else {
      handleDismiss()
    }
  }

  return (
    <div className="install-banner">
      {!showIosHelp ? (
        <>
          <span>📲 Install Truf Scoring ke Home Screen biar makin gampang!</span>
          <div className="install-actions">
            <button className="btn-small" onClick={handleInstall}>
              Install
            </button>
            <button className="btn-small btn-ghost" onClick={handleDismiss}>
              Nanti aja
            </button>
          </div>
        </>
      ) : (
        <>
          <span>
            Di Safari: tap tombol <b>Share</b> 📤, lalu pilih <b>"Add to Home Screen"</b>.
          </span>
          <button className="btn-small" onClick={handleDismiss}>
            Oke
          </button>
        </>
      )}
    </div>
  )
}
