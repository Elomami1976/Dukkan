// المصدر الوحيد لرقم إصدار الواجهة. يجب أن يطابق package.json و src-tauri/Cargo.toml
// و src-tauri/tauri.conf.json. يتحقق من ذلك `npm run check:version`.
export const APP_VERSION = '1.1.2'

export const RELEASES_URL = 'https://github.com/Elomami1976/Dukkan/releases'
const LATEST_RELEASE_API = 'https://api.github.com/repos/Elomami1976/Dukkan/releases/latest'

export type UpdateCheck =
  | { state: 'current'; version: string }
  | { state: 'available'; version: string; url: string }
  | { state: 'offline' }
  | { state: 'failed' }

/** يحوّل "v1.2.3" أو "1.2.3" إلى [1, 2, 3]. يتجاهل أي لاحقة بعد الأرقام الثلاثة. */
export const parseVersion = (value: string): number[] | null => {
  const match = /^v?(\d+)\.(\d+)\.(\d+)/.exec(value.trim())
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null
}

/** موجب إذا كان a أحدث من b، سالب إذا كان أقدم، صفر إذا تساويا. */
export const compareVersions = (a: string, b: string): number => {
  const left = parseVersion(a), right = parseVersion(b)
  if (!left || !right) throw new Error('رقم إصدار غير صالح')
  for (let i = 0; i < 3; i++) if (left[i] !== right[i]) return left[i] - right[i]
  return 0
}

/**
 * يسأل GitHub عن أحدث إصدار منشور ويقارنه بالإصدار الحالي.
 * لا يُرسل أي بيانات عن النشاط أو المستخدم؛ الطلب قراءة عامة بلا ترويسات مخصصة.
 * لا يُنزّل شيئًا: يعيد رابط صفحة الإصدار ليفتحه المستخدم بنفسه.
 */
export async function checkForUpdate(current = APP_VERSION, signal?: AbortSignal): Promise<UpdateCheck> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { state: 'offline' }
  let payload: unknown
  try {
    const response = await fetch(LATEST_RELEASE_API, { signal, headers: { Accept: 'application/vnd.github+json' } })
    if (!response.ok) return { state: 'failed' }
    payload = await response.json()
  } catch {
    return { state: 'offline' }
  }
  if (!payload || typeof payload !== 'object') return { state: 'failed' }
  const row = payload as Record<string, unknown>
  const tag = typeof row.tag_name === 'string' ? row.tag_name : ''
  if (!parseVersion(tag)) return { state: 'failed' }
  const url = typeof row.html_url === 'string' && row.html_url.startsWith('https://github.com/') ? row.html_url : RELEASES_URL
  const latest = tag.replace(/^v/, '')
  try {
    return compareVersions(latest, current) > 0 ? { state: 'available', version: latest, url } : { state: 'current', version: current }
  } catch {
    return { state: 'failed' }
  }
}
