// Cloudflare Pages Function: /healthz (API + database status) for the status display.
import { forwardToApi, type ProxyEnv } from '../proxy/forward'

export const onRequest = (context: { request: Request; env: ProxyEnv }) =>
  forwardToApi(context.request, context.env)
