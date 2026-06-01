import { getRequestHeaders } from 'h3'
import { requireAdmin } from '~/server/utils/auth'

// VULN: Sensitive Data Exposure — exposes all environment variables and request headers
// Admin check enforced; bypass via JWT secret forgery (weak hardcoded secret)

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const headers = getRequestHeaders(event)

  return {
    environment: process.env,
    headers,
    nodeVersion: process.version,
    platform: process.platform,
    cwd: process.cwd(),
    uptime: process.uptime(),
  }
})
