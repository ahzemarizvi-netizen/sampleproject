export type SubmitResult = { status: 'sent' } | { status: 'not-configured' } | { status: 'error'; message: string }

/**
 * Posts JSON to a real endpoint if one is configured. When no endpoint exists we report
 * "not-configured" so the UI never pretends something was sent.
 */
export async function submitJson(endpoint: string | undefined, payload: unknown, timeoutMs = 10000): Promise<SubmitResult> {
  if (!endpoint) return { status: 'not-configured' }
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal })
    if (!res.ok) return { status: 'error', message: `The service responded with an error (${res.status}). Please try again later.` }
    return { status: 'sent' }
  } catch {
    return { status: 'error', message: 'We could not reach the service. Please check your connection and try again.' }
  } finally {
    window.clearTimeout(timer)
  }
}
