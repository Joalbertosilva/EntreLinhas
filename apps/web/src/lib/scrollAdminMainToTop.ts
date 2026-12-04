const ADMIN_MAIN_ID = 'conteudo-principal'

function runScroll(behavior: ScrollBehavior) {
  const main = document.getElementById(ADMIN_MAIN_ID)
  if (main) {
    main.scrollTo({ top: 0, left: 0, behavior })
    main.focus({ preventScroll: true })
  }
  /* Fallback: antes do layout em coluna fixa, quem rolava era a janela. */
  window.scrollTo({ top: 0, left: 0, behavior })
  document.documentElement.scrollTo({ top: 0, left: 0, behavior })
  document.body.scrollTo({ top: 0, left: 0, behavior })
}

/** Rola o painel principal do gerenciador ao topo (o scroll é no `<main>`, não na janela). */
export function scrollAdminMainToTop(behavior: ScrollBehavior = 'smooth') {
  if (typeof document === 'undefined') return
  /* Após o React pintar a nova página, para o scroll não “perder” para o reflow. */
  requestAnimationFrame(() => {
    requestAnimationFrame(() => runScroll(behavior))
  })
}