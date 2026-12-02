'use client'

import { useEffect, useRef, useState } from 'react'

// Section links with a pill that slides under whichever section crosses 40% of the viewport.
export default function NavLinks({ links }) {
  const listRef = useRef(null)
  const pillRef = useRef(null)
  const [active, setActive] = useState(null)

  useEffect(() => {
    const crossing = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? crossing.add(entry.target.id) : crossing.delete(entry.target.id)))
        const current = links.find(({ href }) => crossing.has(href.slice(1)))
        setActive(current ? current.href : null)
      },
      { rootMargin: '-40% 0px -59% 0px' }
    )
    links.forEach(({ href }) => {
      const section = document.querySelector(href)
      if (section) observer.observe(section)
    })
    return () => observer.disconnect()
  }, [links])

  useEffect(() => {
    const pill = pillRef.current
    const place = (slide) => {
      const link = active && listRef.current.querySelector(`a[href="${active}"]`)
      if (!link) {
        pill.dataset.visible = 'false'
        return
      }
      // Slide between links, but appear in place when the pill was hidden.
      const jump = !slide || pill.dataset.visible !== 'true'
      if (jump) pill.style.transition = 'none'
      pill.style.transform = `translateX(${link.offsetLeft}px)`
      pill.style.width = `${link.offsetWidth}px`
      if (jump) {
        pill.getBoundingClientRect()
        pill.style.transition = ''
      }
      pill.dataset.visible = 'true'
    }
    place(true)
    const onResize = () => place(false)
    window.addEventListener('resize', onResize)
    document.fonts?.ready.then(onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [active])

  return (
    <ul ref={listRef} className='relative mr-2 hidden items-center gap-1 text-sm text-muted md:flex'>
      <span
        ref={pillRef}
        aria-hidden
        data-visible='false'
        className='absolute left-0 top-0 h-full rounded-full bg-ink/[0.06] opacity-0 transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] data-[visible=true]:opacity-100 motion-reduce:transition-none'
      />
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            aria-current={active === link.href ? 'location' : undefined}
            className='block rounded-full px-3 py-2 transition-colors hover:text-ink aria-[current]:text-ink'
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
