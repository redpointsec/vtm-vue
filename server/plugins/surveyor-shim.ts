// SurveyorShim - passive traffic monitor (loaded from central CDN).
//
// Injected from a Nitro plugin rather than nuxt.config's app.head or a
// useHead() call in app.vue, because nuxt.config is evaluated at BUILD time —
// process.env there would bake whatever the builder had (nothing) into the
// bundle. The render:html hook runs per request, so the ECS task definition's
// env actually reaches the page.
//
// mpaMode is false — VTM Vue is a client-routed Nuxt SPA, so events should
// batch rather than flush on every full page load.
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    const ingestUrl = process.env.SURVEYOR_INGEST_URL
    if (!ingestUrl) return

    const shimUrl =
      process.env.SURVEYOR_SHIM_URL || 'https://shim.rdpt.dev/surveyor.js'

    const config = {
      ingestUrl,
      apiKey: process.env.SURVEYOR_API_KEY || '',
      appId: process.env.SURVEYOR_APP_ID || '',
      sampleRate: 1.0,
      mpaMode: false,
      debug: false,
    }

    // JSON.stringify can emit "</script>" and close the block early, so escape
    // the sequence that would do it.
    const inline = `window.SurveyorShimConfig=${JSON.stringify(config).replace(
      /</g,
      '\\u003c',
    )};`

    html.bodyAppend.push(
      `<script>${inline}</script>`,
      `<script src="${shimUrl.replace(/"/g, '&quot;')}" defer></script>`,
    )
  })
})
