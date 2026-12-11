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

It reads the talk as UTF-8 and calls renderTalk with the pieces folder, the talk's folder as baseDir, --lang and the talk's file name as origin; writes the HTML to the output; prints every warning prefixed with 'warning: ' on stderr; and prints on stderr a summary line with the output path relative to the current directory, its size in KB, the version, the number of components, and the islands or 'no JS'. When rendering throws a TagError it prints only the error's message on stderr and exits 1 without writing the output. Any other error — for instance a talk that cannot be read — is rethrown and escapes the module's top level uncaught, so Node prints it with its stack and exits with a non-zero status, without writing the output. Likewise an unreadable or invalid manifest.json makes --version and --tags throw uncaught.

### Declarations

`cli.mjs` — Declares 1 function: `readManifest`() (internal).

### Notation

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it.
