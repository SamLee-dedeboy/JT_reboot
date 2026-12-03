import { useEffect, useState } from 'react'

/** The rail's active section: the last one to have reached the reading line, in either scroll direction. */
export default function useActiveSection<Id extends string>(sections: readonly { id: Id }[]) {
  const [activeSection, setActiveSection] = useState<Id>(sections[0].id)
  useEffect(() => {
    const update = () => {
      const readingLine = window.innerHeight * 0.3
      let current = sections[0].id
      for (const { id } of sections) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= readingLine) current = id
      }
      setActiveSection(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [sections])

  return [activeSection, setActiveSection] as const
}
