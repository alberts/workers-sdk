---
"@cloudflare/vite-plugin": patch
"miniflare": patch
"wrangler": patch
---

Use the native local container egress proxy image

Wrangler, Miniflare, and the Vite plugin now use the `cloudflare/proxy-everything` image digest matching Docker's native platform for local container egress interception. This avoids the amd64 emulation path that can make the proxy fail to start on Apple Silicon Docker engines such as OrbStack. User container builds and pulls still target `linux/amd64` for Cloudflare production parity.
