import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

let locks = 0
let previousOverflow = ''

function DialogSurface({
  children,
  onClose,
  label,
  className,
  side,
  onKeyDown,
}) {
  const ref = useRef(null)
  const outsidePress = useRef(false)
  const reduce = useReducedMotion()
  useLayoutEffect(() => {
    const dialog = ref.current
    // Native modal dialogs provide focus containment, inert backgrounds and focus restoration.
    if (locks++ === 0) {
      previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    dialog.showModal()
    dialog.querySelector('[data-autofocus]')?.focus({ preventScroll: true })
    return () => {
      dialog.close()
      if (--locks === 0) document.body.style.overflow = previousOverflow
    }
  }, [])
  const isOutside = (event) => {
    const bounds = ref.current.getBoundingClientRect()
    return (
      event.target === ref.current &&
      (event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom)
    )
  }
  const offset =
    side === 'right'
      ? { x: '100%' }
      : side === 'left'
        ? { x: '-100%' }
        : { y: 18 }
  return (
    <motion.dialog
      ref={ref}
      aria-label={label}
      aria-modal="true"
      className={`gemora-dialog ${side ? `dialog-${side}` : ''} ${className || ''}`}
      initial={reduce ? { opacity: 0 } : { opacity: 0, ...offset }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, ...offset }}
      transition={{ duration: reduce ? 0.08 : 0.25, ease: [0.22, 1, 0.36, 1] }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onSubmit={(event) => event.stopPropagation()}
      onPointerDown={(event) => {
        outsidePress.current = isOutside(event)
      }}
      onClick={(event) => {
        if (outsidePress.current && isOutside(event)) onClose()
        outsidePress.current = false
      }}
      onKeyDown={(event) => {
        if (event.target.closest('dialog') !== ref.current) return
        if (event.key === 'Tab') {
          const controls = [
            ...ref.current.querySelectorAll(
              'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]'
            ),
          ].filter(
            (element) =>
              element.getClientRects().length > 0 && element.tabIndex >= 0
          )
          const first = controls[0]
          const last = controls[controls.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last?.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first?.focus()
          }
        }
        onKeyDown?.(event)
      }}
    >
      {children}
    </motion.dialog>
  )
}

export default function Dialog({ open, children, ...props }) {
  return createPortal(
    <AnimatePresence>
      {open && <DialogSurface {...props}>{children}</DialogSurface>}
    </AnimatePresence>,
    document.body
  )
}
