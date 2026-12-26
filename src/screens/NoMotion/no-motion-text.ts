export function diagramLabel(azDeg: number, elDeg: number): string {
  return (
    `ISS at ${Math.round(azDeg) % 360} degrees, ${Math.round(Math.abs(elDeg))} degrees ` +
    `${elDeg >= 0 ? 'above' : 'below'} the horizon`
  )
}
