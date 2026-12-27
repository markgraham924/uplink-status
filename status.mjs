/**
 * Summarise a snapshot without polling or changing a network.
 * The caller supplies the age in seconds of the oldest observation.
 * The selected route is reported by the gateway, never inferred from link state.
 */
export function describe({ route, primary, backup, age } = {}, maxAge = 90) {
  if (!Number.isFinite(maxAge) || maxAge <= 0) throw new RangeError('Invalid freshness window')
  if (!Number.isFinite(age) || age < 0 || age > maxAge) {
    return { state: 'unknown', title: 'Waiting for fresh data', detail: 'Check when the monitor last reported.' }
  }
  if (primary === false && backup === false) {
    return { state: 'down', title: 'Both links down', detail: 'Check power and the gateway before changing routes.' }
  }
  if (!['primary', 'backup'].includes(route)) {
    return { state: 'unknown', title: 'Route unknown', detail: 'Look for the active route on the gateway.' }
  }
  const usingBackup = route === 'backup'
  const selected = usingBackup ? backup : primary
  if (selected !== true) {
    return { state: 'unknown', title: 'Check the active link', detail: 'The selected route has no confirmed link.' }
  }
  if (usingBackup) {
    return { state: 'backup', title: 'Backup in use', detail: primary === false
      ? 'The primary link is down. The gateway has switched to backup.'
      : 'Check the primary link and routing preference before switching back.' }
  }
  if (backup !== true) {
    return { state: 'degraded', title: 'Reduced resilience', detail: backup === false
      ? 'The primary link is up, but the backup is down.'
      : 'The primary link is up. Check the backup monitor.' }
  }
  return { state: 'ready', title: 'Both links up', detail: 'The gateway is using the primary link. The backup reports online.' }
}
