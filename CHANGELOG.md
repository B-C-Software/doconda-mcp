# Changelog

## 0.9.0 (2026-12-31)

- **New tool `read_file`**: the agent reads any file, audio and video included: whole, by pages or minutes, or searching for words. With `images`, the model gets the pages or the frames of a video as pictures.
- `upload_file` takes audio, video, more pictures, emails, `.zip`, `.rtf`, `.ods`, `.odp` and `.epub` and, from the disk, files of up to 5 GB.
- **Security**: `upload_file` refuses hidden files and folders of your computer (`~/.ssh`, `.env`) and a `filename` with another extension.
- `convert_file` takes audio and video, and `pages` and `time`. Its links work for as long as the result is kept.
- Converting costs €0.01 for every 25 pages or 5 minutes; the 1,000 free conversions a month end.

## 0.8.0 (2026-12-28)

- **`view_pages`** shows the pages of a document to the model as pictures, to check the layout before delivering it.
- `create_document` lays out Markdown in seconds with no AI (`quality: "instant"`) when it comes without a style, pictures or sources.
- The links work for as long as the document is kept, instead of 5 minutes: `links_work_until` says until when.
- `get_report` also lists `format_changes`.

## 0.7.0 (2026-11-01)

- `handleMcpRequest(doconda, req, res, body, options)` takes the tool options, as `createServer` does, so a host can set them per request (SDK 0.10.0). The new `waitSeconds` sets how long `create_document` and `edit_document` wait (240 s by default); Doconda's hosted server uses 50 s for Claude's connector, which gives up on a call after about a minute.

## 0.6.0 (2026-10-31)

- **`create_document` and `edit_document` return after about 4 minutes** (SDK 0.9.0): a document still being made by then comes back with its `id`, `status` and a `note` telling the model to call `get_document` later. Give your client a per-call timeout of 300 s.
- **Security**: `upload_file` with a `url` lets the Doconda API download it, which refuses private addresses; the server no longer downloads it from your machine.
- Requests are retried only when sending them twice is safe (reads and creates), so a conversion or an upload never runs twice.

## 0.5.2 (2026-10-31)

- **Security**: `convert_file` takes only a `file_…` or `doc_…` id (SDK 0.8.2). It used to read any other text as a path on the machine running the server. To convert a local file, upload it first with `upload_file` and its `path`.

## 0.5.1 (2026-10-31)

- Its requests say they come from the MCP server: `User-Agent: doconda-mcp/0.5.1 doconda-js/0.8.1` (SDK 0.8.1).

## 0.5.0 (2026-10-30)

- New tool `convert_file`: any file into another format with no AI (e.g. a PDF to Markdown, Markdown to Word), with OCR for scans. The first 1,000 conversions a month are free, then €0.01 each.
- **Breaking**: the `review_document` tool is gone: the API no longer reviews your files (SDK 0.8.0).
- `get_report` returns only `changes` (what an edit changed); results no longer have `problems` or `style_not_applied`.

## 0.4.5 (2026-10-28)

- No code changes: the first version published through npm trusted publishing (GitHub Actions OIDC) instead of a token (SDK 0.7.2).

## 0.4.4 (2026-10-28)

- The `edit_document` and `review_document` descriptions say what the results contain; the edit description no longer promises a link to the report (SDK 0.7.1).

## 0.4.3 (2026-10-28)

- Each tool's title is also in its `annotations` (`annotations.title`), where the Claude Connectors Directory reads it.

## 0.4.2 (2026-10-28)

- After an edit, `get_report` returns `changes` (each passage added, changed or removed, with the text before and after) instead of `edits` (SDK 0.6.3).
- The `quality` description says `fast` now takes about a minute, takes any style and can't copy a file's design (SDK 0.6.3).

## 0.4.1 (2026-10-27)

- The `get_report` tool lists each automatic fix it tried in `fixes` (what it was, `applied` or `rejected`, and why it was rejected) instead of only counting them. Its description says what it returns, when to call it, and that it answers `report_not_ready` until the document finishes and `content_deleted` once its retention ends (SDK 0.6.2).

## 0.4.0 (2026-10-27)

- The remote server (`https://api.eu.doconda.com/mcp`) accepts OAuth sign-in: clients with MCP authorization add the URL, and the user signs in to Doconda and approves access to one project (read-only or read and write). API keys keep working as before.
- Without a token, the remote server answers every request with `401` and `WWW-Authenticate` pointing at its OAuth metadata; it no longer answers `initialize` and `tools/list` anonymously. Its tools are listed in `/.well-known/mcp/server-card.json`.
- New exports `SERVER_INFO` and `listTools(doconda)`; the server info now has a `title`.
- `upload_file` returns `file_id` and `filename`; it no longer returns `pages`, which was always `null` (SDK 0.6.1).
- A `url` that `upload_file` can't download, including a private address on the hosted server, is `file_unreachable` on `/url` instead of `failed`, so an agent can tell a bad URL from a passing failure.
- `list_documents` leaves out `type` when a document has none (an edit or a review), as it already did with `name`.

## 0.3.3 (2026-10-26)

- `create_document` and `edit_document` take `quality` (`auto`, `fast`, `standard` or `best`) and `max_quality` (the cap for `auto`). Without them nothing changes (`auto`). With a low balance an agent can pick `fast` or cap the level: the highest level's price is held while the document is made.
- Field errors name the tool's own arguments (`file_id`, `instructions`, `markdown`, `source_file_ids`, `data`), not the API's fields.
- On the hosted server, `upload_file` with a `url` only downloads from public addresses.

## 0.3.2 (2026-10-26)

- Every tool now declares a `title` and annotations in `tools/list`: `readOnlyHint` (true for `list_documents`, `get_document`, `get_report` and `read_artifact_data`), `destructiveHint: false` on the tools that write (`create_document`, `upload_file`, `review_document`, `edit_document`), `idempotentHint` and `openWorldHint`. Clients that confirm destructive tools no longer treat reads as destructive, and the server meets the Claude connectors directory's requirement.
- The tools' names, descriptions and schemas don't change.

## 0.3.1 (2026-10-14)

- The package's repository and issues links point to its public repository, `B-C-Software/doconda-mcp`.
- README: the Claude Code command (`claude mcp add --transport stdio doconda --env DOCONDA_API_KEY=ak_eu_… -- npx -y @doconda/mcp`) and how to build and test it.
- `engines`: Node 22 or newer.
- The tools don't change.

## 0.3.0 (2026-10-10)

- Built on `@doconda/sdk` 0.4.0: tool errors come back as `{ error, message, fields? }` with `isError: true`, as before, now also when the SDK returns them instead of throwing.
