// Which of a page's sections is in view: the last one whose top has passed a reading line 40%
// down the viewport, so a section stays current all the way through however tall it is.
// NavRail, SectionBar and SectionTabs all read it, so a rail and the bar or tabs that replace
// it always agree on the current section. Before any section reaches the line, the first one.
import { useEffect, useState } from 'react'

const READING_LINE = 0.4

export default function useScrollSpy(ids: string[], enabled = true) {
  const [active, setActive] = useState(ids[0] ?? '')
  // A string key, so callers can pass a freshly mapped array on every render.
  const idKey = ids.join('|')

  useEffect(() => {
    if (!enabled) return
    const sectionIds = idKey.split('|')

    // Runs on every scroll; React skips the re-render while the section stays the same.
    const update = () => {
      const line = window.innerHeight * READING_LINE
      let current = sectionIds[0] ?? ''
      for (const id of sectionIds) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= line) current = id
      }
      setActive(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [enabled, idKey])

  return ids.includes(active) ? active : (ids[0] ?? '')
}
