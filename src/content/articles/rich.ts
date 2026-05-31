import type { ArticleContent } from './types';

export const RICH_ARTICLES: Record<string, ArticleContent> = {
  'json-to-yaml': {
    updated: '2026-05-13',
    body: `## What this converter does

This tool turns any valid **JSON** document into a clean **YAML** document.
It works fully inside your browser — paste your JSON on the left, and the YAML
appears on the right immediately. Nothing is uploaded.

## When to use JSON-to-YAML conversion

YAML is dramatically easier to read than JSON for configuration files, which is
why Kubernetes manifests, GitHub Actions, Ansible playbooks, Helm charts, and
many CI/CD systems use YAML rather than JSON. If you have a JSON example
(typically a server response, a Postman export, or a generated config), you can
convert it once and commit the YAML version into your repository.

A second common use is **debugging**: long JSON payloads quickly become a wall
of brackets, while the YAML version surfaces the data shape at a glance.

## How JSON maps to YAML

The mapping is mostly trivial, but a few rules matter:

- JSON objects become YAML mappings (key-value pairs, no braces).
- JSON arrays become YAML sequences (\`- item\` lines under their key).
- JSON strings remain strings; we only quote them in YAML when the value would
  otherwise be ambiguous (numbers, \`true\`/\`false\`, \`null\`, leading reserved
  characters).
- JSON \`null\` becomes YAML \`null\` (or \`~\`).
- Numbers and booleans pass through unchanged.

The converter uses [js-yaml](https://github.com/nodeca/js-yaml) under the hood
and follows the YAML 1.2 spec.

## Manual alternatives

If you prefer the command line:

- \`yq -p=json -o=yaml file.json\` — using [yq](https://github.com/mikefarah/yq).
- \`python -c "import sys,json,yaml;print(yaml.safe_dump(json.load(sys.stdin)))" < file.json\`.
- \`ruby -ryaml -rjson -e 'puts YAML.dump(JSON.parse(STDIN.read))' < file.json\`.

This page is convenient when you don't want to install anything and the input
is a small or medium snippet.

## Common pitfalls

- **Top-level arrays**: a JSON array at the root level becomes a YAML sequence
  with no header — that's correct, but some tools (older Helm versions, certain
  validators) prefer a top-level mapping. Wrap the value in an object first if
  needed.
- **Duplicate keys**: JSON objects technically allow duplicate keys; YAML does
  not. The last value wins after conversion, which can silently drop data.
- **Date-like strings**: a string such as \`"2024-03-15"\` is preserved as a
  string in JSON, but YAML auto-parses it as a date. If you need it kept as a
  string, quote it explicitly in YAML.
- **Floating-point precision**: very large floats may render in scientific
  notation. This converter preserves precision but downstream tools may not.

## Privacy

The conversion happens entirely in your browser. Your JSON never leaves your
device, and we do not log what you paste. See our
[privacy policy](/privacy) for full details.`,
    faq: [
      {
        q: 'Is the conversion lossless?',
        a: 'Yes for the vast majority of inputs. JSON has a strict superset of YAML\'s scalar types, and structure (objects, arrays) maps one-to-one. The few edge cases involve duplicate keys, comments, and YAML-specific anchors, none of which exist in JSON.',
      },
      {
        q: 'Does it support multi-document YAML output?',
        a: 'Not directly — JSON has no concept of multiple documents. If you want a multi-document YAML output, paste a JSON array and split the YAML by item.',
      },
      {
        q: 'Can it preserve comments?',
        a: 'JSON does not support comments, so there is nothing to preserve. If you have a "commented JSON" file (JSON5, JSONC), strip the comments first or use a tool that understands them.',
      },
      {
        q: 'Why are some strings quoted in the YAML output?',
        a: 'YAML auto-detects scalar types. To prevent a string like "yes", "no", "null", or "1.0" from being interpreted as a boolean, null, or number, the converter quotes it.',
      },
      {
        q: 'Is my data sent to a server?',
        a: 'No. All parsing and serialization happens inside your browser tab. You can disable your network after the page loads and the converter still works.',
      },
    ],
  },

  'yaml-to-json': {
    updated: '2026-05-13',
    body: `## What this converter does

Paste any **YAML** document — a Kubernetes manifest, a GitHub Actions workflow,
an OpenAPI spec, a docker-compose file — and get the equivalent **JSON**.
Everything runs locally; nothing is uploaded.

## When to use YAML-to-JSON conversion

- Calling APIs that only accept JSON, when you have the configuration in YAML.
- Feeding configs into tools that consume JSON Schema, such as Ajv or
  vscode/intellisense.
- Diffing a YAML change in JSON form when the YAML diff is hard to read because
  of indentation noise.
- Embedding YAML data inside a JSON-only field (an API request body, a
  Terraform variable, etc.).

## How YAML maps to JSON

YAML is mostly a superset of JSON, so the conversion is straightforward:

- YAML mappings (key-value pairs) become JSON objects.
- YAML sequences (\`- item\`) become JSON arrays.
- YAML scalars become JSON strings, numbers, booleans, or \`null\` depending on
  inferred type.
- YAML anchors and aliases (\`&name\`, \`*name\`) are expanded.

The converter uses [js-yaml](https://github.com/nodeca/js-yaml) and follows
YAML 1.2.

## Manual alternatives

- \`yq -p=yaml -o=json file.yaml\`
- \`python -c "import sys,json,yaml;print(json.dumps(yaml.safe_load(sys.stdin),indent=2))" < file.yaml\`
- \`ruby -ryaml -rjson -e 'puts JSON.pretty_generate(YAML.safe_load(STDIN.read))' < file.yaml\`

## Common pitfalls

- **Multi-document YAML**: YAML supports multiple documents separated by
  \`---\`. The converter parses the first document by default. To convert all,
  wrap them in a YAML sequence first.
- **Tags and custom types** (e.g., \`!!python/object\`) are stripped during the
  safe-load step. This is intentional and prevents arbitrary code execution.
- **Tabs in YAML**: YAML forbids tabs as indentation. If your input uses tabs,
  the parser will report a line/column error.
- **Anchors and merges**: YAML's \`<<: *defaults\` merge key expands during
  conversion, producing the resolved object in JSON.

## Privacy

The conversion is entirely client-side. Your YAML never leaves your browser.
See our [privacy policy](/privacy) for full details.`,
    faq: [
      {
        q: 'How big a YAML file can this handle?',
        a: 'A few megabytes is fine; anything larger may briefly block the UI thread. For files over 10 MB, prefer the command line.',
      },
      {
        q: 'Does it support YAML 1.1?',
        a: 'It uses YAML 1.2 semantics. The most visible difference: in YAML 1.1, "yes"/"no" are booleans, but in 1.2 they are strings. To force the 1.1 behavior, quote your booleans.',
      },
      {
        q: 'Why does the JSON look different from another converter?',
        a: 'Likely you are seeing a difference in how anchors expand, how dates are parsed (preserved as ISO strings here), or how floats are rendered. Inspect the YAML carefully and quote any ambiguous scalars.',
      },
      {
        q: 'Can I convert just a sub-section?',
        a: 'Paste only that sub-section. YAML does not require a root mapping; a sequence or scalar at the top level works.',
      },
    ],
  },

  'json-to-typescript': {
    updated: '2026-05-13',
    body: `## What this converter does

Paste any **JSON sample** — typically an API response — and the tool generates
**TypeScript** types you can drop straight into your project. The generated
code uses idiomatic union types, optional properties, and inferred enums where
appropriate.

The generator is [quicktype](https://github.com/glideapps/quicktype), which
powers the type generation for many editor plugins and SaaS products.

## When to use it

- You just got a JSON response from a backend and need typed access to it in
  TypeScript.
- You're integrating a third-party API whose docs are weak but whose responses
  are real.
- You want to refactor an "any-typed" code path with confidence.
- You want sample types for tests, mocks, or fixtures.

## How to read the output

- Each object in your JSON becomes an \`interface\` (or \`type\`, depending on
  your preference).
- Arrays infer their element type. Heterogeneous arrays become unions.
- Optional properties are detected when a field appears in one object instance
  but not another (give it more than one sample to refine).
- Number-typed fields are typed as \`number\`; large numbers as JSON cannot
  represent them precisely beyond 2^53 are flagged.
- Date-shaped strings are usually kept as \`string\`; you can wrap them in your
  own \`Date\` parser at the boundary.

## Manual alternatives

- Install [quicktype](https://github.com/glideapps/quicktype) locally:
  \`quicktype --src-lang json --lang ts --top-level Root sample.json > types.ts\`.
- Write the types by hand — fine for small payloads, painful for nested ones.
- Generate from an OpenAPI / JSON Schema source. If you have a schema, prefer
  that over reverse-engineering from a sample.

## Tips for better output

1. **Use a representative sample**. Edge cases (nulls, empty arrays, missing
   fields) shape the output significantly.
2. **Concatenate multiple responses into a JSON array** before pasting. The
   generator merges types across siblings, which produces more accurate
   optionality.
3. **Top-level name**: rename "Root" to your domain noun (e.g., "User",
   "Order") for nicer imports.
4. **Verify nullability**: optional vs. nullable are different. If the API can
   send \`null\` (vs. omitting the field), declare it explicitly in your code.

## Common pitfalls

- **Sample bias**: a single happy-path sample will not capture optional fields
  or alternative variants.
- **Snake_case keys**: quicktype preserves the original key names by default,
  matching what the wire format uses. Don't auto-rename them — runtime parsing
  expects the original keys.
- **Recursive types**: deeply self-referential structures (a tree of
  \`children\`) are correctly captured but may produce long type names.

## Privacy

The generation runs entirely in your browser. Your JSON does not leave your
device. See our [privacy policy](/privacy) for details.`,
    faq: [
      {
        q: 'Can I generate Zod or io-ts schemas?',
        a: 'Yes — use the dedicated json-to-zod converter for runtime validation schemas with inferred TypeScript types.',
      },
      {
        q: 'Why are some properties optional in the output?',
        a: 'When you give a JSON array of samples, the generator marks a property optional if it is missing in at least one element. Add more samples to refine.',
      },
      {
        q: 'How accurate are the inferred types for numbers?',
        a: 'Integers and decimals are both typed as `number`. JavaScript loses precision past 2^53; the converter does not attempt to model bigints.',
      },
      {
        q: 'Can it generate TypeScript classes instead of interfaces?',
        a: 'Use the "just-types" option to get interfaces; turn it off to get classes with converters. This page uses just-types by default for the cleanest output.',
      },
    ],
  },

  'json-to-go': {
    updated: '2026-05-13',
    body: `## What this converter does

Paste a **JSON** sample and get idiomatic **Go structs** with proper \`json:\`
struct tags. The output compiles cleanly and is ready to use with
\`encoding/json\`, \`json.Decoder\`, or any HTTP client that produces a
\`io.Reader\`.

The generator is [quicktype](https://github.com/glideapps/quicktype).

## When to use it

- You're writing a Go client for a JSON HTTP API.
- You're migrating a service from another language and need Go types to mirror
  the existing payloads.
- You want sample structs for tests, mocks, or fixtures.

## Reading the output

Each JSON object becomes a Go \`struct\` with an exported field per property,
plus a \`json:"name"\` tag matching the original wire name.

\`\`\`go
type User struct {
    ID        int64    \`json:"id"\`
    Name      string   \`json:"name"\`
    Tags      []string \`json:"tags"\`
    CreatedAt string   \`json:"created_at"\`
}
\`\`\`

Heterogeneous arrays become \`[]interface{}\`. Date-shaped strings stay as
\`string\` — you typically parse them to \`time.Time\` at the boundary in your
own code.

## Manual alternatives

- [json-to-go.com](https://mholt.github.io/json-to-go/) and several editor
  plugins offer similar conversion.
- Run quicktype locally: \`quicktype --src-lang json --lang go --top-level User sample.json\`.
- Write the struct by hand — fine for small flat objects.

## Tips for better output

1. Use a **representative sample** — multiple records inside an array let the
   generator infer optional fields correctly.
2. Rename the top-level struct to a domain noun (\`User\`, \`Order\`) instead of
   the generic \`Root\`.
3. If you need pointer fields for optional properties, post-process the output
   or use the \`omitempty\` tag.

## Common pitfalls

- **Snake_case to CamelCase**: Go convention is to export PascalCase fields,
  which the generator does, but the \`json:\` tag preserves the wire name so
  encoding still works.
- **Unknown / extra fields**: the default Go behavior is to ignore unknown
  fields. Use \`json.NewDecoder(r).DisallowUnknownFields()\` if you want
  strictness.
- **Numbers**: the generator uses \`int64\` and \`float64\` by default. Switch
  to \`json.Number\` if you need to preserve precision for very large numbers.

## Privacy

Everything happens client-side; your JSON never leaves your browser. See the
[privacy policy](/privacy).`,
    faq: [
      {
        q: 'Does the output compile straight away?',
        a: 'Yes — paste the struct into a .go file inside a package and `go build` succeeds. You only need to import "encoding/json" when you use it.',
      },
      {
        q: 'Why are some fields typed `interface{}`?',
        a: 'Heterogeneous JSON arrays — for example, `[1, "two", true]` — have no common Go type. Refactor the payload or post-process.',
      },
      {
        q: 'Can I get pointer fields for optionals?',
        a: 'Not directly here. Add an `*` before the type and use the `omitempty` tag if you need to round-trip missing fields.',
      },
      {
        q: 'Does it support encoding/json struct tags for nested types?',
        a: 'Yes — every level gets `json:"..."` tags using the original JSON key names.',
      },
    ],
  },

  'curl-to-fetch': {
    updated: '2026-05-13',
    body: `## What this converter does

Paste a **cURL** command (the kind your browser DevTools "Copy as cURL"
produces) and get a clean **fetch** call you can drop into JavaScript running
in the browser. URL, method, headers, basic-auth, and the request body are all
preserved.

## When to use it

- You captured a request in browser DevTools and want to replay it in your own
  code.
- You're following an API doc that only shows \`curl\` examples and want
  JavaScript instead.
- You're building a quick proof-of-concept against an internal API.

## How the conversion works

The page contains a focused cURL parser that handles the long tail of
real-world curl flags:

- \`-X / --request\` — HTTP method
- \`-H / --header\` — repeated headers, merged in order
- \`-d / --data / --data-raw / --data-binary / --data-urlencode\` — request
  body; \`POST\` is inferred if no method is given
- \`-u / --user\` — basic auth, encoded into the \`Authorization\` header
- \`-A / --user-agent\`, \`-e / --referer\`, \`-b / --cookie\` — header
  shortcuts
- \`-F / --form\` — multipart form (basic support)
- shell line continuations (\`\\\\\\n\`) and quoted strings (single and double)

Flags we don't translate (\`--compressed\`, \`-L\`, \`-k\`, \`-v\`, \`-s\`,
output flags) are dropped silently — they're transport-level options that
\`fetch\` either handles automatically or doesn't model.

## Example

A typical "Copy as cURL" from Chrome:

\`\`\`bash
curl 'https://api.github.com/repos/anthropics/anthropic-sdk-typescript' \\
  -H 'Authorization: Bearer ghp_XXX' \\
  -H 'Accept: application/vnd.github+json'
\`\`\`

becomes:

\`\`\`js
const res = await fetch("https://api.github.com/repos/anthropics/anthropic-sdk-typescript", {
  method: "GET",
  headers: {
    "Authorization": "Bearer ghp_XXX",
    "Accept": "application/vnd.github+json"
  }
});
const data = await res.json();
\`\`\`

## Manual alternatives

- [curlconverter.com](https://curlconverter.com/) — the original online
  converter; supports more target languages.
- Many IDEs (JetBrains, VS Code with REST Client) can import cURL directly.
- Use the \`fetch\` API directly if the request is simple.

## Common pitfalls

- **CORS**: cURL is not subject to browser CORS rules; \`fetch\` is. If the
  endpoint doesn't allow your origin, your \`fetch\` will fail even when the
  cURL works. Run your fetch from a server proxy in that case.
- **Cookies**: cURL sends cookies via \`-b\`. In the browser, \`fetch\` by
  default does not include cookies cross-origin. Add
  \`credentials: 'include'\` and ensure the server sets the right
  \`Access-Control-Allow-Credentials\` header.
- **Compression**: cURL handles \`--compressed\` automatically; the browser
  also handles \`Content-Encoding: gzip\` transparently.
- **Authentication tokens**: paste-as-cURL exports expose real tokens. After
  conversion, rotate any token that ended up in shared chat or version control.

## Privacy

Both the cURL command and the generated code live entirely in your browser.
Nothing is uploaded. See the [privacy policy](/privacy) for details.`,
    faq: [
      {
        q: 'Does it support multipart file uploads?',
        a: 'Partial — `-F` form fields are flattened into the body. For real multipart uploads with binary data, edit the generated code to use FormData.',
      },
      {
        q: 'Can I use the output in Node.js?',
        a: 'Yes. Node 18+ has a global fetch. For older Node versions, use a polyfill like undici, or use the dedicated curl-to-node converter for an http variant.',
      },
      {
        q: 'Why does my converted fetch get a CORS error?',
        a: 'The browser enforces CORS; cURL does not. If the server does not include CORS headers for your origin, the browser blocks the request. Proxy through your backend.',
      },
      {
        q: 'How does the converter detect the content type?',
        a: 'If the body looks like JSON (starts with `{` or `[`), it sets `Content-Type: application/json`. Otherwise it defaults to `application/x-www-form-urlencoded`. Override the header manually if needed.',
      },
    ],
  },

  'base64-decode': {
    updated: '2026-05-13',
    body: `## What this converter does

Decodes any **Base64** (or URL-safe Base64) string back into readable text.
Handles Unicode correctly so emoji and Chinese, Japanese, Korean characters
round-trip without corruption. The decoding happens entirely in your browser.

## When to use it

- Inspecting the payload of a JWT (use the dedicated **JWT Decoder** if you
  also want to see header and claims separately).
- Reading a Base64-encoded value pasted from a config file, log line, or HTTP
  header.
- Decoding the body of \`data:\` URIs and \`Content-Transfer-Encoding: base64\`
  emails.
- Pulling text out of a Base64-encoded blob in a CI variable.

## What Base64 is

Base64 is a binary-to-text encoding that maps groups of 3 bytes to 4 ASCII
characters from the set \`A&ndash;Z a&ndash;z 0&ndash;9 + /\` (and \`=\` for
padding). It increases the size of the data by about 33% in exchange for being
safe to ship through systems that only handle text.

There is a common variant called **URL-safe Base64** that replaces \`+\` with
\`-\` and \`/\` with \`_\`, and omits the \`=\` padding. JWTs use this variant.
This decoder handles both automatically.

## Manual alternatives

- macOS/Linux: \`echo "SGVsbG8=" | base64 -d\`
- Windows PowerShell: \`[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String("SGVsbG8="))\`
- Python: \`base64.b64decode("SGVsbG8=").decode("utf-8")\`
- Browser console: \`atob("SGVsbG8=")\` (but \`atob\` does not handle Unicode
  correctly out of the box).

## Common pitfalls

- **Invalid characters**: anything outside the Base64 alphabet (notably spaces
  introduced by line wrapping) is stripped before decoding.
- **Wrong padding**: Base64 strings must be a multiple of 4 characters. URL-safe
  encodings often omit padding; this decoder re-adds it.
- **Binary data**: if the original bytes were not UTF-8 text, the output will
  contain replacement characters. Use a hex decoder instead.
- **Decoding twice**: some systems double-encode. If your decoded output still
  looks like Base64, run it through again.

## Privacy

All decoding happens inside your browser. The string you paste never leaves
your device. See the [privacy policy](/privacy).`,
    faq: [
      {
        q: 'Why is the result garbled?',
        a: 'The original bytes were probably not text. Try the hex-to-text converter, or open the bytes in a hex viewer.',
      },
      {
        q: 'Does it handle URL-safe Base64 from JWTs?',
        a: 'Yes. It auto-detects URL-safe input (containing `-` or `_`) and re-pads it before decoding.',
      },
      {
        q: 'What is the maximum input size?',
        a: 'A few megabytes is fine. Beyond that, the browser may briefly block while decoding. For large blobs, use the command line.',
      },
      {
        q: 'Is the result encoded back as UTF-8?',
        a: 'Yes. The bytes are interpreted as UTF-8 and rendered as a string. If you need a hex view of raw bytes, use the hex-to-text converter.',
      },
    ],
  },

  'jwt-decode': {
    updated: '2026-05-13',
    body: `## What this converter does

Decodes the **header** and **payload** of a JSON Web Token (JWT) so you can
inspect the claims without verifying the signature. The decoding runs entirely
in your browser.

> ⚠️ This is a **decoder**, not a verifier. The signature is not checked. Never
> paste a production token into untrusted tools. Use this site to inspect tokens
> you already own.

## When to use it

- Debugging an OAuth or OIDC integration — checking the \`aud\`, \`iss\`,
  \`exp\`, \`scope\` claims.
- Reading a token printed by your auth library to confirm what role / claims it
  carries.
- Exploring what a third-party API returns in a session token.

## Anatomy of a JWT

A JWT consists of three URL-safe Base64 segments joined by dots:
\`HEADER.PAYLOAD.SIGNATURE\`.

- **Header** — declares the signing algorithm (\`alg\`) and token type.
- **Payload** — the JSON claims your application cares about (\`sub\`,
  \`exp\`, \`iat\`, custom fields).
- **Signature** — a cryptographic proof that the token was issued by a holder
  of the signing key. Verifying it requires the issuer's public key (for
  asymmetric algorithms like \`RS256\`, \`ES256\`) or the shared secret (for
  symmetric algorithms like \`HS256\`).

## Why we don't verify here

Verification needs the issuer's signing key. Pasting a private key into a
browser tool is not safe. For verification, use a library in your application
code (\`jose\` in JavaScript, \`PyJWT\` in Python, etc.) and the official
JWKS endpoint of your identity provider.

## Common pitfalls

- **Decoded ≠ trusted**: a decoded JWT is just JSON. Until you verify the
  signature, anyone can craft a token with any claims.
- **\`exp\` is in seconds**: not milliseconds. The decoder also shows the
  human-readable expiry.
- **\`alg: "none"\`**: never accept tokens signed with the \`none\` algorithm.
  This is a known JWT footgun.
- **URL-safe vs. standard Base64**: JWTs always use URL-safe Base64; the
  decoder handles both, but other libraries may not.

## Privacy and safety

The token stays in your browser; it is never transmitted to a server. That
said, the only fully safe way to handle a real production token is to never
copy it out of its secure storage in the first place. If you must inspect a
production token, redact it immediately afterward and rotate if necessary.

See the [privacy policy](/privacy) for what (little) data we and our partners
collect.`,
    faq: [
      {
        q: 'Why does the decoded payload show "signature: ..." but warn it is not verified?',
        a: 'The signature is shown so you can copy it for diagnostic purposes, but the decoder cannot check it without the issuer\'s public key. Use a server-side library for verification.',
      },
      {
        q: 'Is it safe to paste my production access token here?',
        a: 'Technically the token stays in your browser, but any time a secret leaves its secure storage it is at risk. Decode test tokens, or revoke production tokens after inspection.',
      },
      {
        q: 'Why is `exp` showing a date 50 years in the future?',
        a: 'JWT `exp` is in seconds, not milliseconds. The decoder converts and displays the human-readable expiry.',
      },
      {
        q: 'My token has 4 segments, why?',
        a: 'You likely have an encrypted JWT (JWE), not a signed JWT (JWS). JWE has 5 segments, JWS has 3. Encrypted tokens cannot be inspected without the recipient\'s private key.',
      },
    ],
  },

  'csv-to-json': {
    updated: '2026-05-13',
    body: `## What this converter does

Converts a **CSV** file into a JSON array of objects, using the first row as
column headers. Quoted fields, embedded commas, and embedded newlines are all
parsed correctly. Numbers and booleans are coerced automatically.

The parser is [papaparse](https://www.papaparse.com/), the most battle-tested
JavaScript CSV implementation.

## When to use it

- Importing a spreadsheet export into a JSON-based system.
- Quickly inspecting a CSV by shape rather than scrolling sideways.
- Feeding the rows into a JSON-only API (e.g., for a bulk insert endpoint).
- Producing fixtures for tests when the source of truth is a spreadsheet.

## How the conversion works

- The first non-empty row is treated as headers.
- Each subsequent row becomes an object keyed by the headers.
- Cells that look like integers (\`42\`) or floats (\`3.14\`) become numbers.
- Cells that look like \`true\` / \`false\` become booleans.
- Empty cells become \`""\` (empty string), not \`null\`. Use a downstream map
  if you need null.

## Manual alternatives

- \`csvtojson < file.csv\` (npm).
- Python: \`import csv,json; json.dump(list(csv.DictReader(open("file.csv"))), sys.stdout)\`.
- \`mlr --c2j cat file.csv\` (Miller).

## Common pitfalls

- **Encoding**: if your CSV came from Excel, it may be UTF-8 with BOM or
  Windows-1252. The BOM is handled; non-UTF-8 may produce \`�\` characters.
  Re-save as UTF-8.
- **Header conflicts**: if two columns share the same header, later columns
  overwrite earlier ones in the JSON object.
- **Numbers with leading zeros**: \`007\` is auto-typed to number \`7\` and
  loses the zero. To preserve it, the value must arrive quoted (\`"007"\`).
- **European decimals**: commas as decimal separators (\`3,14\`) collide with
  CSV's field separator. Convert to dot-decimals first.
- **Mixed types in a column**: that's allowed by JSON but may break downstream
  consumers expecting homogeneous types.

## Privacy

The conversion happens in your browser. The CSV never leaves your device. See
the [privacy policy](/privacy).`,
    faq: [
      {
        q: 'Can it handle tab-separated values (TSV)?',
        a: 'Yes. The parser auto-detects the delimiter from the first row. Tabs and semicolons work as well as commas.',
      },
      {
        q: 'How big a CSV can it handle?',
        a: 'A few megabytes is fine. Beyond that, streaming on the command line is faster.',
      },
      {
        q: 'Why are some numeric fields strings in the output?',
        a: 'Probably the field contained spaces, leading zeros, or a non-ASCII digit. Strip whitespace and quote the value if you want it preserved literally.',
      },
      {
        q: 'Can it output a JSON Lines (ndjson) file instead?',
        a: 'Not directly here. After conversion, pipe the JSON array through `jq -c ".[]"` to get one row per line.',
      },
    ],
  },

  'unix-to-iso': {
    updated: '2026-05-13',
    body: `## What this converter does

Converts a **Unix timestamp** (seconds or milliseconds) into an ISO 8601 date
string, a UTC date, and a local date — and also shows a relative description
("3 hours ago", "in 2 days"). The conversion runs in your browser.

## What a Unix timestamp is

A Unix timestamp counts the number of seconds since the **Unix epoch**:
1970-01-01 00:00:00 UTC. Many APIs and databases use seconds; some
(particularly JavaScript and many newer APIs) use milliseconds. The converter
auto-detects: 10-digit numbers are seconds, 13-digit are milliseconds.

## When to use it

- Reading log lines and debug output that include raw timestamps.
- Inspecting cookies and tokens whose \`exp\` / \`iat\` claims are in epoch
  seconds.
- Cross-checking that your database stored the right moment.
- Validating CDN cache headers.

## Manual alternatives

- macOS/Linux: \`date -d @1700000000\` (GNU \`date\`) or
  \`date -r 1700000000\` (BSD \`date\`).
- Python: \`from datetime import datetime, timezone; datetime.fromtimestamp(1700000000, tz=timezone.utc).isoformat()\`.
- JavaScript: \`new Date(1700000000 * 1000).toISOString()\`.

## Common pitfalls

- **Seconds vs. milliseconds**: a 13-digit number is milliseconds. Passing it
  through a function that expects seconds gives a date 50,000 years in the
  future.
- **Timezones**: the ISO output is always UTC. The "local" output uses the
  timezone of the browser. Beware of mixing them.
- **Negative timestamps**: pre-1970 dates are negative; some legacy systems
  reject them.
- **Year 2038**: a 32-bit signed timestamp overflows on 2038-01-19. Most modern
  systems use 64-bit timestamps and are unaffected.

## Privacy

The timestamp is converted entirely in your browser. See the
[privacy policy](/privacy).`,
    faq: [
      {
        q: 'How does the converter decide between seconds and milliseconds?',
        a: 'It uses the digit count: 10 digits or fewer is seconds, 13 digits is milliseconds. Times before 2001 in seconds are 9 digits, so the heuristic works back to the late 1970s.',
      },
      {
        q: 'Why is the local time different from ISO?',
        a: 'ISO time is in UTC. Local time uses your machine\'s timezone. They represent the same instant.',
      },
      {
        q: 'How do I convert in the other direction?',
        a: 'Use the iso-to-unix converter to parse ISO 8601 / RFC 3339 / human dates back to a Unix timestamp.',
      },
      {
        q: 'Are nanoseconds supported?',
        a: 'Not directly. Truncate the trailing nanosecond digits before pasting, or use the iso-to-unix converter with a full ISO 8601 nanosecond string.',
      },
    ],
  },

  'cron-explain': {
    updated: '2026-05-13',
    body: `## What this converter does

Translates a **cron expression** into a plain-English description of when it
fires. The translation runs in your browser via
[cronstrue](https://github.com/bradymholt/cronstrue).

## Anatomy of a cron expression

The classic five-field form:

\`\`\`
*  *  *  *  *
│  │  │  │  └── day of week (0–6, Sun = 0)
│  │  │  └───── month (1–12)
│  │  └──────── day of month (1–31)
│  └─────────── hour (0–23)
└────────────── minute (0–59)
\`\`\`

Common extensions:

- \`*/n\` — every \`n\` units.
- \`a-b\` — inclusive range.
- \`a,b\` — list of values.
- A sixth field for seconds (used by Quartz, AWS, and some k8s libraries).

## Examples

| Expression       | Meaning |
| ---------------- | ------- |
| \`* * * * *\`    | Every minute |
| \`0 * * * *\`    | At minute 0 of every hour |
| \`0 9 * * 1-5\`  | At 09:00 every weekday |
| \`*/15 * * * *\` | Every 15 minutes |
| \`0 0 1 * *\`    | At midnight on the first of every month |
| \`0 0 * * 0\`    | At midnight every Sunday |
| \`0 0 1 1 *\`    | At midnight on New Year's Day |

## When to use it

- Verifying a \`crontab\` line before committing.
- Sanity-checking a Kubernetes CronJob schedule.
- Translating between team members who don't share a cron memorization.
- Spotting "every second" bugs ("\`* * * * * *\`" with six \`*\`s).

## Common pitfalls

- **Day-of-month vs. day-of-week**: when you set both, the rule fires when
  *either* matches, not both. Avoid using both unless you mean it.
- **Timezone**: cron schedules typically run in the host's local time, but
  systemd timers and some cloud cron services use UTC. Confirm the timezone of
  your runner.
- **Five vs. six fields**: the leading seconds field is non-standard; use it
  only if the runtime documents support.
- **\`0\` for Sunday**: most cron implementations use 0 for Sunday, but a few
  use 7. Both usually work; pick one and be consistent.

## Privacy

All translation happens in your browser. See the [privacy policy](/privacy).`,
    faq: [
      {
        q: 'Does it accept the six-field (seconds) form?',
        a: 'Yes — `30 0 9 * * *` runs at 09:00:30 every day. cronstrue auto-detects whether a leading seconds field is present.',
      },
      {
        q: 'How can I see the next few run times?',
        a: 'This page only describes the schedule; to compute next runs, use a library like later-cron or cronosjs locally.',
      },
      {
        q: 'Does it understand AWS / Quartz extensions like `?` and `L`?',
        a: 'Many of them, yes — including `?` (no specific value), `L` (last day), and `W` (nearest weekday). Output may say "as specified by Quartz" for edge cases.',
      },
      {
        q: 'Why does the description differ slightly from another tool?',
        a: 'cronstrue uses a particular phrasing convention. The underlying schedule is the same — just compare the expression itself.',
      },
    ],
  },

  'markdown-to-word': {
    updated: '2026-05-31',
    body: `## What this converter does

This tool converts **Markdown** text into a properly formatted **Word document (.docx)**. Paste your Markdown on the left, preview the rendered output on the right, then click **Download DOCX** to get your file. Everything runs in your browser — no file is uploaded.

## When to use Markdown to Word

- You write documentation, notes, or reports in Markdown but need to share with colleagues who use Word.
- You want to convert ChatGPT, Claude, or other AI assistant outputs into professional documents.
- You need to submit formatted documents for review, and the recipient expects \`.docx\` format.
- You maintain content in Markdown for version control but need to export for non-technical stakeholders.

## What formatting is preserved

The converter supports all standard GitHub-Flavored Markdown (GFM) elements:

- **Headings** (H1 through H6) become Word heading styles
- **Bold**, *italic*, and ~~strikethrough~~ text
- Ordered and unordered **lists**
- **Code blocks** with monospace font and background shading
- **Tables** with header row styling
- **Blockquotes** with left border styling
- **Links** are preserved as colored, underlined text
- **Inline code** with monospace formatting

## How it works

1. Paste or type your Markdown in the editor
2. The preview pane shows the rendered HTML in real time
3. Click **Download DOCX** to generate and download the Word file
4. Optionally download as HTML or Markdown

## Privacy

Your content is processed entirely in the browser using the \`docx\` JavaScript library. No data is sent to any server.`,
    faq: [
      { q: 'Does it support images in the Word output?', a: 'Currently, the converter handles text-based formatting (headings, lists, tables, code, etc.). Image embedding in DOCX is planned for a future update.' },
      { q: 'Can I customize the Word document styles?', a: 'The converter uses clean default styles. Custom template support is planned for a future release.' },
      { q: 'Is there a file size limit?', a: 'There is no strict limit for Markdown input since it is text-based. The generated DOCX files are typically very small.' },
      { q: 'Does it work offline?', a: 'Yes. Once the page is loaded, all conversion happens in your browser and works without an internet connection.' },
    ],
  },

  'docx-to-markdown': {
    updated: '2026-05-31',
    body: `## What this converter does

Upload a **Word document (.docx)** and get clean **GitHub-Flavored Markdown** output. The converter extracts the document structure — headings, paragraphs, lists, bold, italic, links — and produces readable Markdown text.

## When to use DOCX to Markdown

- **RAG pipelines**: Convert Word documents to Markdown for ingestion into retrieval-augmented generation systems.
- **Knowledge bases**: Migrate content from Word to static site generators (Hugo, Jekyll, Docusaurus) or wikis.
- **Technical documentation**: Convert legacy Word docs to Markdown for version control in Git.
- **CMS migration**: Import content from Word into headless CMS platforms that use Markdown.
- **AI workflows**: Prepare Word document content for processing by AI assistants.

## How it works

1. Click **Upload DOCX** or drag and drop a \`.docx\` file
2. The file is parsed in your browser using the Mammoth library
3. The extracted HTML is converted to clean Markdown
4. Copy the output or download the \`.md\` file

## What is preserved

- Document headings and hierarchy
- Bold, italic, and other text formatting
- Ordered and unordered lists
- Hyperlinks
- Basic table structure
- Images (as reference links)

## Privacy

The entire conversion runs in your browser. Your Word document is never uploaded to any server. You can verify this in your browser's DevTools network panel.`,
    faq: [
      { q: 'What Word formats are supported?', a: 'The converter supports .docx files (the modern Office Open XML format). Legacy .doc files are not supported — please save them as .docx first.' },
      { q: 'Is there a file size limit?', a: 'The upload limit is 10 MB. For larger documents, consider splitting them into smaller sections.' },
      { q: 'Does it handle complex Word formatting?', a: 'The converter preserves semantic structure (headings, lists, bold, italic, links). Visual-only formatting like custom fonts, colors, and page layout is stripped to produce clean Markdown.' },
      { q: 'Can I use this for batch conversion?', a: 'Currently the tool processes one file at a time. Batch conversion is planned for a future release.' },
    ],
  },

  'markdown-to-pdf': {
    updated: '2026-05-31',
    body: `## What this converter does

Convert **Markdown** into a polished **PDF** document using your browser's built-in print functionality. Paste your Markdown, preview the rendered output, and use the **Print / Save as PDF** button to generate a clean PDF file.

## When to use Markdown to PDF

- Export technical documentation or reports as PDF for distribution.
- Create print-ready documents from Markdown notes.
- Generate PDF versions of READMEs or changelogs.
- Produce client-facing documents from Markdown source files.

## How it works

1. Paste or type your Markdown in the editor
2. Preview the rendered HTML in real time
3. Click **Print / Save as PDF** — this opens your browser's print dialog
4. Select "Save as PDF" as the destination and click Save

## Supported formatting

All GitHub-Flavored Markdown elements render beautifully in the PDF output:
headings, bold, italic, tables, code blocks, lists, blockquotes, links, and images.

## Privacy

Your content stays in your browser. The PDF is generated using your browser's native print engine — no external service is involved.`,
    faq: [
      { q: 'Why does it use the browser print dialog?', a: 'The browser print engine produces the highest-quality PDF output with proper fonts, layout, and page breaks. It also works offline and requires no external dependencies.' },
      { q: 'Can I customize the PDF styling?', a: 'The rendered output uses clean, professional typography. For advanced customization, you can download the HTML version and modify the CSS before printing.' },
      { q: 'Does it support page breaks?', a: 'The browser print dialog handles page breaks automatically based on content length.' },
      { q: 'Is there a page limit?', a: 'No. The PDF can be as long as your Markdown content requires.' },
    ],
  },

  'chatgpt-to-word': {
    updated: '2026-05-31',
    body: `## What this converter does

Paste the **Markdown output from ChatGPT, Claude, or any AI assistant** and download it as a clean, formatted **Word document (.docx)**. Perfect for turning AI-generated content into shareable documents.

## When to use ChatGPT to Word

- You received a detailed response from ChatGPT or Claude and want to share it as a Word document.
- You need to submit AI-generated reports, summaries, or analyses in a professional document format.
- You want to edit and refine AI output in Word before sharing with your team.
- You are building a workflow that involves AI content generation followed by document distribution.

## How it works

1. Copy the response from ChatGPT, Claude, or any AI assistant
2. Paste it into the editor (AI responses are typically in Markdown format)
3. Preview the formatted output on the right
4. Click **Download DOCX** to get your Word file

## What formatting is preserved

AI assistants typically output GitHub-Flavored Markdown with:
- **Headings** for sections and subsections
- **Bold** and *italic* for emphasis
- Numbered and bulleted **lists** for steps and options
- **Code blocks** for technical content
- **Tables** for structured data
- **Blockquotes** for callouts

All of these are faithfully converted to Word document formatting.

## Privacy

Your AI conversation content stays in your browser. Nothing is uploaded or stored on any server.`,
    faq: [
      { q: 'Does it work with Claude, Gemini, and other AI outputs?', a: 'Yes. Most AI assistants output Markdown-formatted text. Simply copy and paste the response into the editor.' },
      { q: 'What if the AI output contains special characters?', a: 'The converter handles standard Markdown formatting including special characters, code snippets, and Unicode text.' },
      { q: 'Can I combine multiple AI responses into one document?', a: 'Yes. Paste all responses into the editor, separated by headings or horizontal rules (---), and download as a single DOCX.' },
      { q: 'Is the formatting the same as in ChatGPT?', a: 'The Word output preserves the semantic structure (headings, lists, bold, etc.) from the Markdown. Visual styling may differ from the ChatGPT interface but the content and structure are preserved.' },
    ],
  },

  'html-to-markdown': {
    updated: '2026-05-31',
    body: `## What this converter does

Paste **HTML** markup and get clean **GitHub-Flavored Markdown** output. The converter handles headings, paragraphs, lists, tables, links, images, code blocks, blockquotes, and inline formatting. Runs entirely in your browser.

## When to use HTML to Markdown

- **Content migration**: Move blog posts or articles from HTML-based platforms to Markdown-based systems (Jekyll, Hugo, Docusaurus).
- **Web scraping cleanup**: Turn scraped HTML content into readable Markdown for documentation or knowledge bases.
- **CMS migration**: Convert HTML content to Markdown for headless CMS platforms.
- **Developer workflows**: Strip HTML from content for use in README files, documentation, or Markdown-based tools.

## How it works

1. Paste your HTML in the left editor
2. Clean Markdown appears on the right immediately
3. Copy the output or use the Swap button to go from Markdown back to HTML

## What is converted

| HTML Element | Markdown Output |
| ------------ | --------------- |
| \`<h1>\` to \`<h6>\` | \`#\` to \`######\` |
| \`<strong>\`, \`<b>\` | \`**bold**\` |
| \`<em>\`, \`<i>\` | \`*italic*\` |
| \`<a>\` | \`[text](url)\` |
| \`<img>\` | \`![alt](src)\` |
| \`<ul>\`, \`<ol>\` | \`-\` or \`1.\` lists |
| \`<pre><code>\` | fenced code blocks |
| \`<blockquote>\` | \`>\` prefix |
| \`<table>\` | GFM table syntax |
| \`<del>\` | \`~~strikethrough~~\` |

## Privacy

All conversion happens locally in your browser. No HTML content is sent to any server.`,
    faq: [
      { q: 'Does it handle inline CSS or class attributes?', a: 'The converter focuses on semantic HTML structure. Inline styles, classes, and visual-only attributes are stripped to produce clean Markdown.' },
      { q: 'What about script and style tags?', a: 'Script and style elements are automatically removed from the output.' },
      { q: 'Can I convert a full HTML page?', a: 'Yes. The converter handles full HTML documents including DOCTYPE, html, head, and body tags. It extracts the content and converts it to Markdown.' },
      { q: 'Is the Markdown output compatible with GitHub?', a: 'Yes. The output uses GitHub-Flavored Markdown (GFM) syntax, which is compatible with GitHub, GitLab, and most Markdown renderers.' },
    ],
  },
};
