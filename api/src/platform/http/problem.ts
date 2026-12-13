// RFC 9457 "problem details": the shape of every error response from the API.
import { STATUS_CODES } from 'node:http'

/** Body of an `application/problem+json` response. */
export interface Problem {
  type: string
  title: string
  status: number
  detail?: string
}

export const PROBLEM_CONTENT_TYPE = 'application/problem+json'

/** Builds a problem body. The title defaults to the standard HTTP reason phrase (e.g. "Forbidden"). */
export function problem(status: number, detail?: string, title?: string): Problem {
  const body: Problem = { type: 'about:blank', title: title ?? STATUS_CODES[status] ?? 'Error', status }
  if (detail !== undefined) body.detail = detail
  return body
}
