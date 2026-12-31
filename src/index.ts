import { Server } from "@modelcontextprotocol/sdk/server/index.js"
import { CallToolRequestSchema, ListToolsRequestSchema, type ToolAnnotations } from "@modelcontextprotocol/sdk/types.js"
import { type Doconda, DocondaError, type ToolOptions, toolPictures } from "@doconda/sdk"

// ===== Constants =====

const READ: ToolAnnotations = { readOnlyHint: true, idempotentHint: true, openWorldHint: false }
const WRITE: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
}

export const TOOL_ANNOTATIONS: Record<string, { title: string; annotations: ToolAnnotations }> = {
  create_document: { title: "Create document", annotations: WRITE },
  upload_file: { title: "Upload file", annotations: { ...WRITE, openWorldHint: true } },
  read_file: { title: "Read file", annotations: { ...WRITE, idempotentHint: true } },
  convert_file: { title: "Convert file", annotations: WRITE },
  edit_document: { title: "Edit document", annotations: WRITE },
  view_pages: { title: "View pages", annotations: READ },
  list_documents: { title: "List documents", annotations: READ },
  get_document: { title: "Get document", annotations: READ },
  get_report: { title: "Get report", annotations: READ },
  read_artifact_data: { title: "Read artifact data", annotations: READ },
}

export const SERVER_INFO = { name: "doconda", title: "Doconda", version: "0.9.0" }

const PICTURED = new Set(["view_pages", "read_file"])

// ===== Helpers =====

async function pictures(doconda: Doconda, output: unknown) {
  return (await toolPictures(doconda, output)).map(({ bytes, type }) => ({
    type: "image" as const,
    data: Buffer.from(bytes).toString("base64"),
    mimeType: type || "image/png",
  }))
}

// ===== Public API =====

export function listTools(doconda: Doconda, options: ToolOptions = {}) {
  return doconda.tools({ listDocuments: true, ...options }).map(({ name, description, inputSchema }) => {
    const { title, annotations } = TOOL_ANNOTATIONS[name]
    return { name, title, description, inputSchema, annotations: { title, ...annotations } }
  })
}

export function createServer(doconda: Doconda, options: ToolOptions = {}): Server {
  const tools = doconda.tools({ listDocuments: true, ...options })
  const server = new Server(SERVER_INFO, {
    capabilities: { tools: {} },
    instructions:
      "Doconda reads any file (documents, scans, photos, audio and video), converts files between formats, creates and edits documents (Word, PDF, PowerPoint, Excel) and makes artifacts (web pages with shared data). Share the links it returns with the user; they work for as long as the document is kept.",
  })

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: listTools(doconda, options) }))

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const tool = tools.find((t) => t.name === request.params.name)
    if (!tool) return { isError: true, content: [{ type: "text", text: `Unknown tool ${request.params.name}.` }] }
    try {
      const result = await tool.run(request.params.arguments ?? {})
      const failed = typeof result === "object" && result !== null && "error" in result
      return {
        ...(failed ? { isError: true } : {}),
        content: [
          { type: "text", text: failed ? JSON.stringify(result) : JSON.stringify(result, null, 2) },
          ...(PICTURED.has(tool.name) && !failed ? await pictures(doconda, result) : []),
        ],
      }
    } catch (err) {
      const e =
        err instanceof DocondaError
          ? { error: err.code, message: err.message, fields: err.errors }
          : { error: "failed", message: String((err as Error)?.message ?? err) }
      return { isError: true, content: [{ type: "text", text: JSON.stringify(e) }] }
    }
  })

  return server
}
