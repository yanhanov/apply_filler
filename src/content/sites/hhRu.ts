/** HeadHunter (hh.ru) form helpers — Magritte UI, letter toggle, response page. */

const HH_HOST =
  /(^|\.)(hh\.(ru|kz|uz|ge|az)|headhunter\.(kz|kg|ge)|rabota\.by|jobs\.tut\.by)$/i

export function isHhRuHost(hostname = location.hostname): boolean {
  return HH_HOST.test(hostname.replace(/^www\./, ''))
}

export function isHhVacancyResponsePage(href = location.href): boolean {
  return /\/applicant\/vacancy_response\b/i.test(href) || /[?&]vacancyId=/i.test(href)
}

function visibleEnough(el: HTMLElement): boolean {
  const style = window.getComputedStyle(el)
  if (style.display === 'none' || style.visibility === 'hidden') return false
  const rect = el.getBoundingClientRect()
  return rect.width > 0 || rect.height > 0 || el.offsetParent !== null
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function hhVacancyId(href = location.href): string {
  return href.match(/[?&]vacancyId=(\d+)/i)?.[1] || href.match(/\/vacancy\/(\d+)/i)?.[1] || ''
}

/** Employer question text inside a vacancy-response task block. */
export function hhTaskQuestion(el: HTMLElement): string {
  const body = el.closest('[data-qa="task-body"]')
  if (!body) return ''
  const question = body.querySelector('[data-qa="task-question"]')
  return (question?.textContent ?? '').replace(/\s+/g, ' ').trim()
}

type ReactFiber = {
  return: ReactFiber | null
  memoizedProps?: Record<string, unknown> | null
}

type FinalFormApi = {
  change: (name: string, value: unknown) => void
  getRegisteredFields: () => string[]
}

function reactFiber(el: HTMLElement): ReactFiber | null {
  const record = el as unknown as Record<string, unknown>
  const key = Object.keys(record).find((item) => item.startsWith('__reactFiber$'))
  if (!key) return null
  const fiber = record[key]
  if (!fiber || typeof fiber !== 'object') return null
  return fiber as ReactFiber
}

function walkFiber(el: HTMLElement, limit = 48): ReactFiber[] {
  const chain: ReactFiber[] = []
  let fiber = reactFiber(el)
  for (let i = 0; i < limit && fiber; i += 1) {
    chain.push(fiber)
    fiber = fiber.return
  }
  return chain
}

function findFinalFormApi(el: HTMLElement): FinalFormApi | null {
  for (const fiber of walkFiber(el)) {
    const value = fiber.memoizedProps?.value
    if (!value || typeof value !== 'object') continue
    const api = value as Partial<FinalFormApi>
    if (typeof api.change === 'function' && typeof api.getRegisteredFields === 'function') {
      return api as FinalFormApi
    }
  }
  return null
}

function findSetLetterValue(el: HTMLElement): ((value: string) => void) | null {
  for (const fiber of walkFiber(el, 60)) {
    const fn = fiber.memoizedProps?.setLetterValue
    if (typeof fn === 'function') return fn as (value: string) => void
  }
  return null
}

/**
 * hh.ru response fields are react-final-form controlled inputs.
 * A native value setter updates the DOM and is wiped on the next render.
 */
export function fillHhControl(el: HTMLElement, value: string): boolean {
  if (!isHhRuHost() || !value) return false

  const qa = el.getAttribute('data-qa') ?? ''
  const isLetter =
    el instanceof HTMLTextAreaElement &&
    /letter-input/i.test(qa) &&
    !/toggle|generate|delete|remove/i.test(qa)

  if (isLetter) {
    const setLetter = findSetLetterValue(el)
    if (setLetter) {
      setLetter(value)
      return true
    }
  }

  const name = el.getAttribute('name')
  if (!name) return false
  if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) {
    return false
  }

  const api = findFinalFormApi(el)
  if (!api) return false
  api.change(name, value)
  return true
}

/** Push a radio/checkbox choice into the same final-form store. */
export function commitHhFieldValue(el: HTMLElement, value: unknown): boolean {
  if (!isHhRuHost()) return false
  const name = el.getAttribute('name')
  if (!name) return false
  const api = findFinalFormApi(el)
  if (!api) return false
  api.change(name, value)
  return true
}

/** Expand collapsed “сопроводительное письмо” before scan/fill. */
export async function prepareHhRuForm(): Promise<void> {
  if (!isHhRuHost()) return
  if (findHhRuCoverLetterTextarea()) return

  const toggles = Array.from(
    document.querySelectorAll<HTMLElement>(
      [
        '[data-qa="vacancy-response-letter-toggle"]',
        '[data-qa*="letter-toggle" i]',
        '[role="button"][data-qa*="letter" i]',
      ].join(', '),
    ),
  )

  for (const btn of toggles) {
    if (!visibleEnough(btn)) continue
    const text = (btn.textContent ?? '').replace(/\s+/g, ' ').trim()
    const qa = btn.getAttribute('data-qa') ?? ''
    if (/сгенер|generate/i.test(text) || /generate/i.test(qa)) continue
    const looksToggle =
      /letter-toggle/i.test(qa) ||
      /сопровод/i.test(text) ||
      (/письм/i.test(text) && /добав|прикреп|написать|открыть/i.test(text))
    if (!looksToggle) continue
    // Already expanded → button often says “Удалить” / hide
    if (/удал|скрыть|убрать/i.test(text) && !/добав|прикреп|написать/i.test(text)) continue
    btn.click()
    for (let i = 0; i < 8; i += 1) {
      await sleep(80)
      if (findHhRuCoverLetterTextarea()) return
    }
    break
  }

  // Fallback: text buttons without data-qa
  if (!findHhRuCoverLetterTextarea()) {
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('button'))
    for (const btn of buttons) {
      if (!visibleEnough(btn)) continue
      const text = (btn.textContent ?? '').replace(/\s+/g, ' ').trim()
      if (
        /сопровод/i.test(text) &&
        /добав|прикреп|написать/i.test(text) &&
        !/удал|скрыть/i.test(text)
      ) {
        btn.click()
        await sleep(350)
        break
      }
    }
  }
}

export function hhFieldHint(el: HTMLElement): string {
  const chunks = [
    hhTaskQuestion(el),
    el.getAttribute('data-qa') ?? '',
    el.getAttribute('name') ?? '',
    el.getAttribute('placeholder') ?? '',
    el.getAttribute('aria-label') ?? '',
    el.id,
  ]

  const labeled = el.closest('[data-qa]')
  if (labeled && labeled !== el) {
    chunks.push(labeled.getAttribute('data-qa') ?? '')
  }

  // Magritte often puts the question title in a sibling / parent block.
  // Start at the parent: the control itself can match [class*="magritte"].
  const block = el.parentElement?.closest(
    '[data-qa*="response" i], [data-qa*="question" i], [data-qa*="task" i], [class*="magritte"], form, fieldset, li, section, div',
  )
  if (block) {
    const title = block.querySelector(
      '[data-qa*="title" i], [data-qa*="label" i], legend, h1, h2, h3, h4, label, p, span',
    )
    const t = (title?.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (t && t.length < 220) chunks.push(t)
  }

  return chunks.filter(Boolean).join(' ')
}

export function looksLikeHhCoverLetter(hint: string, el?: HTMLElement): boolean {
  const h = hint.toLowerCase()
  if (/сопровод|cover\s*letter|motivation\s*letter|covering\s*letter/i.test(h)) return true
  if (/письм/.test(h) && /отклик|вакан|сопровод|cover|letter|напиш/i.test(h)) return true
  if (el?.getAttribute('name') === 'text' && (isHhVacancyResponsePage() || /letter|response/i.test(h))) {
    return true
  }
  const qa = el?.getAttribute('data-qa') ?? ''
  if (/letter/i.test(qa) && !/delete|remove|toggle/i.test(qa)) return true
  return false
}

export function findHhRuCoverLetterTextarea(): HTMLTextAreaElement | null {
  const selectors = [
    'textarea[data-qa*="letter" i]',
    'textarea[name="text"]',
    'textarea[placeholder*="сопровод" i]',
    'textarea[placeholder*="письм" i]',
    'textarea[aria-label*="сопровод" i]',
    'textarea[aria-label*="письм" i]',
    '[data-qa="vacancy-response-popup-form"] textarea',
    '[data-qa*="vacancy-response" i] textarea',
  ]

  for (const sel of selectors) {
    const nodes = Array.from(document.querySelectorAll<HTMLTextAreaElement>(sel))
    for (const el of nodes) {
      const hint = hhFieldHint(el)
      if (looksLikeHhCoverLetter(hint, el) || sel.includes('letter') || el.name === 'text') {
        return el
      }
    }
  }

  // Last resort on response page: single large textarea
  if (isHhVacancyResponsePage()) {
    const areas = Array.from(document.querySelectorAll<HTMLTextAreaElement>('textarea')).filter(
      (el) => !el.disabled,
    )
    if (areas.length === 1) return areas[0]
    const letterish = areas.find((el) => looksLikeHhCoverLetter(hhFieldHint(el), el))
    if (letterish) return letterish
  }

  return null
}

export function findHhRuContentEditableLetter(): HTMLElement | null {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('[contenteditable="true"]'),
  )
  for (const el of nodes) {
    if (!visibleEnough(el) && !isHhVacancyResponsePage()) continue
    if (looksLikeHhCoverLetter(hhFieldHint(el), el)) return el
  }
  return null
}
