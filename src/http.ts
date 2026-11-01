import type { IncomingMessage, ServerResponse } from "node:http"
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js"
import type { Doconda, ToolOptions } from "@doconda/sdk"
import { createServer } from "./index.ts"

// ===== Public API =====

export async function handleMcpRequest(
  doconda: Doconda,
  req: IncomingMessage,
  res: ServerResponse,
  body: unknown,
  options: ToolOptions = {},
): Promise<void> {
  const server = createServer(doconda, options)
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
  res.on("close", () => {
    void transport.close()
    void server.close()
  })
  await server.connect(transport)
  await transport.handleRequest(req, res, body)
}
