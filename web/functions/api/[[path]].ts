// Cloudflare Pages Function: every request to /api/* goes to the Node.js API.
// Static files are served by Pages directly and never reach this function.
import { forwardToApi, type ProxyEnv } from '../../proxy/forward'

export const onRequest = (context: { request: Request; env: ProxyEnv }) =>
  forwardToApi(context.request, context.env)
