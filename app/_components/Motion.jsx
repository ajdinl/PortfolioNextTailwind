'use client'

import { useEffect } from 'react'

/*
  Page-wide motion, attached through data attributes so the sections stay server components.
  The start states live in globals.css under html[data-build], which the inline script in page.jsx
  only sets when JS runs and motion is allowed, so everyone else gets the finished static page.

  [data-split]     heading whose MaskLine children rise out of a clipped slot
  .reveal          block fades up when it enters the viewport, blocks entering together stagger
  [data-timeline]  accent line drawn down a timeline with the scroll, [data-dot] lights up as it passes
  [data-magnetic]  element leans towards the pointer (value = pull strength)
*/

const LINE = 0.7 // viewport height share where the timeline "pen" sits
// Keeps the hover colour fades of buttons and links while transform is overridden inline.
const COLORS = 'background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, text-decoration-color 0.2s ease'

function revealOnEnter() {
  const observer = new IntersectionObserver(
    (entries) => {
      const entering = entries
        .filter((entry) => entry.isIntersecting || entry.boundingClientRect.bottom < 0)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      entering.forEach(({ target }, index) => {
        if (target.classList.contains('reveal')) target.style.setProperty('--stagger', Math.min(index, 6))
        target.classList.add('is-in')
        observer.unobserve(target)
      })
    },
    { rootMargin: '0px 0px -10% 0px' }
  )
  document.querySelectorAll('.reveal, [data-split]').forEach((element) => observer.observe(element))
  return () => observer.disconnect()
}

function drawTimelines() {
  const tracks = [...document.querySelectorAll('[data-timeline]')].map((line) => ({
    line,
    box: line.parentElement,
    dots: [...line.parentElement.querySelectorAll('[data-dot]')],
  }))
  const visible = new Set()
  let frame = 0

  const update = () => {
    frame = 0
    const pen = window.innerHeight * LINE
    visible.forEach(({ line, box, dots }) => {
      const rect = box.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, (pen - rect.top) / rect.height))
      line.style.transform = `scaleY(${progress.toFixed(4)})`
      dots.forEach((dot) => {
        const { top, height } = dot.getBoundingClientRect()
        dot.classList.toggle('is-lit', top + height / 2 <= pen)
      })
    })
  }
  const schedule = () => (frame ||= requestAnimationFrame(update))

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const track = tracks.find((item) => item.box === entry.target)
      if (entry.isIntersecting) visible.add(track)
      else visible.delete(track)
    })
    schedule()
  })
  tracks.forEach(({ box }) => observer.observe(box))
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  }
}

function magnetic() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {}

  const cleanups = [...document.querySelectorAll('[data-magnetic]')].map((element) => {
    const strength = parseFloat(element.dataset.magnetic) || 0.3
    let box = null
    const enter = () => {
      box = element.getBoundingClientRect()
      element.style.transition = `transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1), ${COLORS}`
    }
    const move = (event) => {
      box ??= element.getBoundingClientRect()
      const x = (event.clientX - box.left - box.width / 2) * strength
      const y = (event.clientY - box.top - box.height / 2) * strength
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
    }
    // Springs back with a small overshoot.
    const leave = () => {
      box = null
      element.style.transition = `transform 0.7s cubic-bezier(0.3, 1.8, 0.5, 1), ${COLORS}`
      element.style.transform = ''
    }
    element.addEventListener('pointerenter', enter)
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', leave)
    return () => {
      element.removeEventListener('pointerenter', enter)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', leave)
      element.style.transition = element.style.transform = ''
    }
  })
  return () => cleanups.forEach((cleanup) => cleanup())
}

export default function Motion() {
  useEffect(() => {
    if (!document.documentElement.hasAttribute('data-build')) return
    const cleanups = [revealOnEnter(), drawTimelines(), magnetic()]
    return () => cleanups.forEach((cleanup) => cleanup())
  }, [])

  return null
}
