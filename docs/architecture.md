# Architecture

The portal is a backend for its own frontend. The browser never talks to the APIs, and never sees a token.

```mermaid
flowchart LR
    Browser -->|pages, forms, chat| Portal
    Portal -->|the visitor's token| Core[Core API]
    Portal -->|the visitor's token| Agent[Agent API]
    Agent -->|the visitor's token| Core
    Browser <-->|test payment| PayHere
    PayHere -->|signed notification| Core
```

| Folder | What it holds |
| --- | --- |
| `src/app` | The pages, rendered on the server |
| `src/actions` | Server actions: everything that a form can change |
| `src/app/api` | The chat's stream and the list of chats |
| `src/components` | The pieces of the pages |
| `src/lib` | The API client, the session, times and amounts |
| `src/proxy.ts` | Runs before every page: renews the session and sets the content security policy |

## Session

Signing in stores two cookies, an access token for 15 minutes and a refresh token for 7 days. Both are `HttpOnly` and `SameSite=Lax`. On `https://` they are also `Secure`, with the `__Host-` prefix.

Pages can't set cookies, so `proxy.ts` renews the session before the page is made. If the core API is away, the session is kept for later. If it says that the session has ended, the cookies go.

The pages hide what someone may not do, but the APIs decide it.

## Requests from other sites

- Next.js compares the origin of every server action with the host.
- The chat's routes need `Sec-Fetch-Site: same-origin`, which only the browser can set.
- After signing in, people go only to paths on this site.

## Content security policy

Each page gets a new nonce, and only scripts with it run. Forms can go to this site or to PayHere's sandbox. No other site can frame a page. CineAgent's answers are rendered without HTML and without pictures, since the address of a picture could carry a chat to another server.

## Times

All times are shown in the cinema's time zone, Asia/Colombo, wherever the visitor is. `src/lib/format.ts` is the only place that formats them.
