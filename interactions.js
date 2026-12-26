// WebKit pauses animations in hidden tabs. Don't stall a close or a link.
export async function settle(animation) {
  if (!animation || document.hidden) return
  const finish = () => { if (document.hidden) animation.finish() }
  document.addEventListener('visibilitychange', finish)
  try {
    await animation.finished
  } catch {
    // Changing the motion preference can cancel a running CSS animation.
  } finally {
    document.removeEventListener('visibilitychange', finish)
  }
}

// Replay the preset even on consecutive clicks in the same direction.
export function reveal(element) {
  element.classList.add('reveal')
  const animation = element.getAnimations().find(a => a.animationName === 'enter')
  if (!animation) {
    element.classList.remove('reveal')
    return
  }
  animation.currentTime = 0
  animation.onfinish = animation.oncancel = () => element.classList.remove('reveal')
}

export function bindDialog(dialog, closeButton) {
  async function close() {
    if (!dialog.open || dialog.hasAttribute('data-closing')) return
    dialog.setAttribute('data-closing', '')
    const exit = dialog.getAnimations().find(a => a.animationName === 'exit')
    if (exit) await settle(exit)
    dialog.close()
    dialog.removeAttribute('data-closing')
  }

  closeButton.onclick = close
  dialog.addEventListener('cancel', event => {
    event.preventDefault()
    close()
  })
  return close
}
