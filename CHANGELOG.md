# Changelog

All notable changes to this project are documented in this file.

Changes are organized into the following categories:

- **Added:** New features or functionality introduced to the project.
- **Changed:** Modifications to existing functionality that do not add new features.
- **Fixed:** Bug fixes that resolve issues or correct unintended behavior.
- **Removed:** Features or components that have been removed from the project.

## [Unreleased]

- Changes for the next release are available in development branches.

## [v0.1.0] - 2026-12-31

A rewrite, with a new design and settings.

### Added - v0.1.0

- Sign-in, sign-up and one-click demo accounts, an account page, and privacy and terms pages (#3).
- A seat map, checkout with a countdown, test payments, and tickets with QR codes (#4).
- CineAgent on every page, with cards to confirm or decline, and saved chats (#5).
- A staff area for sales, bookings, movies, halls and showtimes, read-only for the demo account (#6).
- Light and dark themes, a strict content security policy, and API types from the core API's description (#2).
- 33 unit tests, 12 end-to-end tests with accessibility checks, CI, CodeQL, Dependabot and a Dockerfile (#2, #4).

### Changed - v0.1.0

- Next.js 16, React 19, Tailwind CSS 4 and TypeScript 6 (#2).
- The browser talks only to the portal. Tokens stay in cookies that scripts can't read (#2).
- `/ai-agent` moved to `/chat`, and `/contact` and `/halls` to `/about`.

### Fixed - v0.1.0

- Showtimes were shifted by the visitor's time zone (#4).
- Booked seats still looked free after a booking, and an empty ticket list showed an error (#4).

### Removed - v0.1.0

- The `NEXT_PUBLIC_*` settings, and the example user that everyone shared (#2).

## [v0.1.0-beta.1] - 2026-12-31

The first tagged version: the original code, with only the fixes it needs to install and start.

Known issues:

- There is no sign-in: everyone is the same example user, and the browser calls the APIs directly. Run it locally only.
- The seat map doesn't refresh after a booking.
- Showtimes on the movie page can be shown in the wrong time zone.
- Movie posters come from a storage account that no longer allows public access.
- The edit button on a ticket does nothing.
- `npm audit` still reports advisories in packages that v0.1.0 replaces or updates.

### Added - v0.1.0-beta.1

- Home page with the movies and halls, a movie page with showtimes and a seat map, and a tickets page.
- Chat with CineAgent, in a floating window and on its own page.

### Fixed - v0.1.0-beta.1

- Booking works. The portal sent the seats as an object, so the core API refused every booking with a 422.
- The production build works. It stopped at `/movie`, which read the URL's query outside a Suspense boundary.
- Next.js is updated to the newest 15.x release.
- The license link points to this repository.

<!-- e.g., -->
<!-- Unreleased -->
<!-- v2.0.0 -->
<!-- v0.1.0 -->
<!-- v0.1.0-beta.1 -->
<!-- v0.0.1 -->

[Unreleased]: https://github.com/dileepadev/cinewave-demo-portal/branches
[v0.1.0-beta.1]: https://github.com/dileepadev/cinewave-demo-portal/releases/tag/v0.1.0-beta.1
[v0.1.0]: https://github.com/dileepadev/cinewave-demo-portal/releases/tag/v0.1.0
