import shared from './shared.module.css'

/** For a link that leaves the app. From Lucide (ISC licence), "arrow-up-right". */
export function LeaveIcon() {
  return (
    <svg class={shared.leaveIcon} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  )
}
