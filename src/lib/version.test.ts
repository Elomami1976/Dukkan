import { afterEach, describe, expect, it, vi } from 'vitest'
import { APP_VERSION, checkForUpdate, compareVersions, parseVersion, RELEASES_URL } from './version'

const json = (body: unknown, ok = true) => Promise.resolve({ ok, json: () => Promise.resolve(body) } as Response)

afterEach(() => { vi.unstubAllGlobals() })

describe('version comparison', () => {
  it('orders releases by major, minor and patch', () => {
    expect(compareVersions('1.1.2', '1.1.1')).toBeGreaterThan(0)
    expect(compareVersions('1.2.0', '1.10.0')).toBeLessThan(0)
    expect(compareVersions('2.0.0', '1.99.99')).toBeGreaterThan(0)
    expect(compareVersions('v1.1.1', '1.1.1')).toBe(0)
  })
  it('reads a tag with a suffix and rejects nonsense', () => {
    expect(parseVersion('v1.1.2-beta.1')).toEqual([1, 1, 2])
    expect(parseVersion('latest')).toBeNull()
    expect(parseVersion('1.1')).toBeNull()
    expect(() => compareVersions('1.1.1', 'latest')).toThrow()
  })
})

describe('update check', () => {
  it('reports a newer release with its page link', async () => {
    vi.stubGlobal('fetch', () => json({ tag_name: 'v1.2.0', html_url: 'https://github.com/Elomami1976/Dukkan/releases/tag/v1.2.0' }))
    expect(await checkForUpdate('1.1.1')).toEqual({ state: 'available', version: '1.2.0', url: 'https://github.com/Elomami1976/Dukkan/releases/tag/v1.2.0' })
  })
  it('reports the current version when the release is the same or older', async () => {
    vi.stubGlobal('fetch', () => json({ tag_name: 'v1.1.1' }))
    expect(await checkForUpdate('1.1.1')).toEqual({ state: 'current', version: '1.1.1' })
    vi.stubGlobal('fetch', () => json({ tag_name: 'v1.0.0' }))
    expect(await checkForUpdate('1.1.1')).toEqual({ state: 'current', version: '1.1.1' })
  })
  it('falls back to the releases page when the link is not a github url', async () => {
    vi.stubGlobal('fetch', () => json({ tag_name: 'v2.0.0', html_url: 'javascript:alert(1)' }))
    expect(await checkForUpdate('1.1.1')).toEqual({ state: 'available', version: '2.0.0', url: RELEASES_URL })
  })
  it('treats a network failure as offline and a bad payload as failed', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('network down')))
    expect(await checkForUpdate('1.1.1')).toEqual({ state: 'offline' })
    vi.stubGlobal('fetch', () => json({}, false))
    expect(await checkForUpdate('1.1.1')).toEqual({ state: 'failed' })
    vi.stubGlobal('fetch', () => json({ tag_name: 'nightly' }))
    expect(await checkForUpdate('1.1.1')).toEqual({ state: 'failed' })
  })
  it('does not reach the network when the device reports itself offline', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    vi.stubGlobal('navigator', { onLine: false })
    expect(await checkForUpdate('1.1.1')).toEqual({ state: 'offline' })
    expect(fetchSpy).not.toHaveBeenCalled()
  })
  it('defaults to the shipped version', async () => {
    vi.stubGlobal('fetch', () => json({ tag_name: `v${APP_VERSION}` }))
    expect(await checkForUpdate()).toEqual({ state: 'current', version: APP_VERSION })
  })
})
