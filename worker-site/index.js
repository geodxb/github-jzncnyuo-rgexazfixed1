addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)
  const pathname = url.pathname

  try {
    // Try to get the asset from KV first
    const asset = await getAssetFromKV(event, {
      mapRequestToAsset: req => {
        const url = new URL(req.url)
        // For SPA routing, if the path doesn't have a file extension and isn't a known API route,
        // serve index.html
        if (!url.pathname.includes('.') && !url.pathname.startsWith('/api')) {
          return new Request(`${url.origin}/index.html`, req)
        }
        return req
      }
    })
    
    return asset
  } catch (e) {
    // If asset is not found, serve index.html for SPA routing
    try {
      const indexAsset = await getAssetFromKV(event, {
        mapRequestToAsset: req => new Request(`${new URL(req.url).origin}/index.html`, req)
      })
      return indexAsset
    } catch (indexError) {
      return new Response('Not found', { status: 404 })
    }
  }
}

// Import the KV asset handler
import { getAssetFromKV } from '@cloudflare/kv-asset-handler'