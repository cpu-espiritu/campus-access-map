import { describe, it, expect } from 'vitest'
import { escapeHtml } from '../../../src/lib/escapeHtml'
import { makeIcon } from '../../../src/lib/makeIcon'

describe('escapeHtml', () => {
  it('escapes every character that is special in HTML', () => {
    expect(escapeHtml(`<b a="1" b='2'>&`)).toBe('&lt;b a=&quot;1&quot; b=&#39;2&#39;&gt;&amp;')
  })
  it('leaves ordinary names alone and treats missing ones as empty', () => {
    expect(escapeHtml('Main Library')).toBe('Main Library')
    expect(escapeHtml(null)).toBe('')
  })
})

describe('map marker', () => {
  it.each([
    '"><img src=x onerror=alert(1)>',
    '" onmouseover="alert(1)',
  ])('shows a hostile building name as text: %s', (name) => {
    const element = document.createElement('div')
    element.innerHTML = makeIcon('#22c55e', name, true).options.html

    const marker = element.querySelector('[role="img"]')
    expect(element.querySelector('img')).toBeNull()
    expect(marker.hasAttribute('onmouseover')).toBe(false)
    expect(marker.getAttribute('aria-label')).toBe(`${name} - operational`)
    expect(marker.textContent).toContain(name)
  })
})
