// The password page. Deliberately carries no logos, company or product names.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export function loginPage({ next = '/', error = false } = {}) {
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#000000">
<title>Private preview</title>
<link rel="icon" href="data:,">
<style>
* { box-sizing: border-box; }
html, body { height: 100%; margin: 0; }
body { display: grid; place-items: center; padding: 1.25rem; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #ffffff;
  background:
    radial-gradient(circle at 22% 30%, rgba(61, 245, 255, .14), transparent 42%),
    radial-gradient(circle at 78% 34%, rgba(229, 82, 122, .14), transparent 40%),
    radial-gradient(circle at 55% 82%, rgba(153, 102, 255, .14), transparent 42%),
    #000000; -webkit-font-smoothing: antialiased; }
.card { width: min(26rem, 100%); padding: 2.4rem 2.2rem 2.1rem; border-radius: 0; background: rgba(20, 20, 20, .8);
  border: 1px solid rgba(255, 255, 255, .14); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px);
  box-shadow: 0 2rem 5rem -1.5rem rgba(0, 0, 0, .7); }
.eyebrow { margin: 0; font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: .7rem; letter-spacing: .2em; text-transform: uppercase; color: #a3a3a3; }
h1 { margin: .7rem 0 .5rem; font-weight: 300; font-size: 2rem; line-height: 1.1; letter-spacing: -.01em; }
p.lede { margin: 0 0 1.6rem; font-size: 1rem; line-height: 1.5; color: #a3a3a3; }
label { display: block; margin-bottom: .45rem; font-size: .85rem; font-weight: 600; }
input { width: 100%; height: 3.25rem; padding: 0 1rem; border-radius: 0; border: 1px solid rgba(255, 255, 255, .3);
  background: rgba(255, 255, 255, .06); color: inherit; font: inherit; font-size: 1.05rem; }
input:focus-visible { outline: 2px solid #3df5ff; outline-offset: 2px; }
button { width: 100%; height: 3.3rem; margin-top: 1rem; border: 0; border-radius: 0; cursor: pointer; font: inherit; font-size: 1.05rem;
  font-weight: 600; color: #000000; background: #ffffff; transition: transform .16s cubic-bezier(.23, 1, .32, 1); }
button:active { transform: scale(.97); }
button:focus-visible { outline: 2px solid #3df5ff; outline-offset: 3px; }
.error { margin: .8rem 0 0; font-size: .9rem; color: #ff8fa9; }
@media (prefers-reduced-motion: reduce) { button { transition: none; } }
</style>
</head>
<body>
<main class="card">
  <p class="eyebrow">Private preview</p>
  <h1>Enter the password</h1>
  <p class="lede">This concept is shared for review only.</p>
  <form method="post" action="/_login">
    <input type="hidden" name="next" value="${escape(next)}">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required autofocus${error ? ' aria-describedby="error" aria-invalid="true"' : ''}>
    ${error ? '<p class="error" id="error" role="alert">That password isn’t right. Please try again.</p>' : ''}
    <button type="submit">View the site</button>
  </form>
</main>
</body>
</html>`
}
