import { useEffect, useRef, useState } from 'react'

export function useLocalStorage(
  key,
  initialValue,
  validate = (value) => value
) {
  const validator = useRef(validate)
  validator.current = validate
  const initial = useRef(initialValue)
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(`gemora:${key}`)
      return stored ? validate(JSON.parse(stored)) : initialValue
    } catch {
      return initialValue
    }
  })
  useEffect(() => {
    try {
      window.localStorage.setItem(`gemora:${key}`, JSON.stringify(value))
    } catch {
      /* Storage may be disabled. */
    }
  }, [key, value])
  useEffect(() => {
    const sync = (event) => {
      if (event.key !== `gemora:${key}` && event.key !== null) return
      try {
        setValue(
          event.newValue
            ? validator.current(JSON.parse(event.newValue))
            : initial.current
        )
      } catch {
        setValue(initial.current)
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key])
  return [value, setValue]
}
