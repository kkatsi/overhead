export function loadingHeadline(waitingFor: 'location' | 'orbit'): string {
  return waitingFor === 'orbit' ? 'Getting the ISS orbit.' : 'Getting your location.'
}
