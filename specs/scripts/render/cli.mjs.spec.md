---
predictable: spec
---
## Specification Details
- **ID:** SPEC-065
- **Name:** scripts/render/cli.mjs

### Description
<!-- predictable:module-summary=This module is the command-line entry point for rendering a talk piece, providing usage help, contract printing, tag listing, and version output. -->
**Areas:** Piece Rendering

The command-line entry point 540-ds-render (scripts/render/cli.mjs), which renders a talk written with <rev-…> tags to a static HTML page and prints the reference the authors need.

Arguments are parsed with node:util parseArgs, allowing positionals, with the options -o/--out, --lang, --pieces, --contract, --tags, -v/--version and -h/--help. An option parseArgs rejects prints its message followed by the usage on stderr and exits with status 2. --help prints the usage on stdout and exits 0.

The pieces folder is --pieces when given; otherwise the first of the folder above the script and the pieces folder two levels above it that holds a manifest.json; otherwise the current directory.

--contract prints CONTRATO.md, next to the script, on stdout and exits 0. --version prints the version field of the pieces folder's manifest.json and exits 0. --tags with no positionals prints the manifest's tags object as indented JSON and exits 0; with positionals it maps each name to a tag (kept as is when it starts with rev-, otherwise rev- followed by the name with camelCase turned into kebab-case and lowercased), prints the known ones as indented JSON and exits 0, or, when any name is unknown, prints 'unknown tag' (plural 'unknown tags' for more than one) with the unknown names and the known tags on stderr and exits 1. These options are checked in that order: --help, --contract, --version, --tags.

Otherwise exactly one positional, the talk, is required; with none or more the usage goes to stderr and the process exits 2. The output is -o when given, else the talk's path with a trailing .rev.html, .html or .htm (case-insensitive) replaced by .html. When the output would be the talk itself it prints 'the output would overwrite <talk>; name it with -o' and exits 2 without writing.

It reads the talk as UTF-8 and calls renderTalk with the pieces folder, the talk's folder as baseDir, --lang and the talk's file name as origin; writes the HTML to the output; prints every warning prefixed with 'warning: ' on stderr; and prints on stderr a summary line with the output path relative to the current directory, its size in KB, the version, the number of components, and the islands or 'no JS'. When rendering throws a TagError it prints only the error's message on stderr and exits 1 without writing the output.

Every message and exit goes through one writer: it writes the text (to stdout for status 0, to stderr otherwise) and exits with the status only once the write has completed, so output through a pipe is never cut short. When the stream fails with EPIPE (the reader closed early, as with | head) it still exits with the intended status and prints nothing more; any other stream error exits 1.

Only TagError is caught while rendering. Any other error escapes uncaught and Node ends the process with status 1 and the error's stack trace on stderr, writing no output: a talk that does not exist or cannot be read (ENOENT and the like), an output that cannot be written, or any other failure of renderTalk. The same holds before rendering: a missing or unreadable manifest.json for --version or --tags, or invalid JSON in it, and an unreadable CONTRATO.md for --contract, escape uncaught.

### Declarations

`cli.mjs` — Declares 1 function: `readManifest`() (internal).

### Notation

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it.
