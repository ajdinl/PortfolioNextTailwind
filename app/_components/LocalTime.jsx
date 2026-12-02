'use client'

import { useEffect, useState } from 'react'

const format = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Sarajevo',
  timeZoneName: 'short',
})

// Live clock in my time zone, so a recruiter in another one can tell when a reply is likely.
export default function LocalTime({ place }) {
  const [time, setTime] = useState(null)

  useEffect(() => {
    const tick = () => setTime(format.format(new Date()))
    tick()
    const timer = setInterval(tick, 15000)
    return () => clearInterval(timer)
  }, [])

  return (
    <p className='inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-faint'>
      <span className='pulse-dot h-2 w-2 rounded-full bg-accent' aria-hidden />
      <span>
        Local time in {place}: <time className='tabular-nums text-ink'>{time ?? '--:--'}</time>
      </span>
    </p>
  )
}
