// Cloudflare Worker in front of the site (index.html; everything else is excluded by .assetsignore).
// Every request passes through here first. Visitors without a valid session
// cookie get the password page instead of the site or any of its files.
//
// Secrets (set with `wrangler secret put`, never stored in the repo):
//   SITE_PASSWORD   – the password visitors type
//   SESSION_SECRET  – random text used to sign the session cookie

import { loginPage } from './loginPage.js'

const COOKIE = 'preview_session'
const SESSION_DAYS = 14

const encoder = new TextEncoder()

async function hmac(secret, message) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message))
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
}

// Compare two strings without revealing where they differ
function sameText(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

function readCookie(request, name) {
  const header = request.headers.get('Cookie') || ''
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return v.join('=')
  }
  return null
}

async function hasSession(request, env) {
  const value = readCookie(request, COOKIE)
  if (!value) return false
  const [expires, sig] = value.split('.')
  if (!expires || !sig || Number(expires) < Date.now()) return false
  return sameText(sig, await hmac(env.SESSION_SECRET, `session:${expires}`))
}

// Only allow redirects back to a path on this site
function safeNext(value) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}

function withPrivateHeaders(response) {
  const res = new Response(response.body, response)
  res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  res.headers.set('Referrer-Policy', 'same-origin')
  res.headers.set('X-Content-Type-Options', 'nosniff')
  return res
}

function page(html, status = 200, extraHeaders = {}) {
  return withPrivateHeaders(
    new Response(html, {
      status,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders },
    })
  )
}

async function handleLogin(request, env, url) {
  const form = await request.formData()
  const password = String(form.get('password') || '')
  const next = safeNext(String(form.get('next') || '/'))
  // Hash both sides so the comparison takes the same time whatever is typed
  const ok = sameText(await hmac(env.SESSION_SECRET, `pw:${password}`), await hmac(env.SESSION_SECRET, `pw:${env.SITE_PASSWORD}`))
  if (!ok) {
    // A short pause slows down repeated guessing
    await new Promise((r) => setTimeout(r, 800))
    return page(loginPage({ next, error: true }), 401)
  }
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  const cookie = `${COOKIE}=${expires}.${await hmac(env.SESSION_SECRET, `session:${expires}`)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`
  return withPrivateHeaders(new Response(null, { status: 303, headers: { Location: new URL(next, url).toString(), 'Set-Cookie': cookie, 'Cache-Control': 'no-store' } }))
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (!env.SITE_PASSWORD || !env.SESSION_SECRET) {
      return page('<p style="font-family:sans-serif">This preview isn’t configured yet.</p>', 503)
    }

    if (url.pathname === '/_login' && request.method === 'POST') return handleLogin(request, env, url)

    if (url.pathname === '/_logout') {
      return withPrivateHeaders(
        new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` } })
      )
    }

    if (await hasSession(request, env)) {
      const res = withPrivateHeaders(await env.ASSETS.fetch(request))
      res.headers.set('Cache-Control', 'private, max-age=300')
      return res
    }

    // Not signed in: show the password page for anything that looks like a page,
    // and a plain refusal for files (models, images, scripts)
    const wantsPage = request.method === 'GET' && (request.headers.get('Accept') || '').includes('text/html')
    if (wantsPage) return page(loginPage({ next: url.pathname + url.search }), 401)
    return withPrivateHeaders(new Response('Unauthorised', { status: 401, headers: { 'Cache-Control': 'no-store' } }))
  },
}
