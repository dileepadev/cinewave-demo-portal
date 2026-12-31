# Changelog

All notable changes to this project are documented in this file.

Changes are organized into the following categories:

- **Added:** New features or functionality introduced to the project.
- **Changed:** Modifications to existing functionality that do not add new features.
- **Fixed:** Bug fixes that resolve issues or correct unintended behavior.
- **Removed:** Features or components that have been removed from the project.

## [Unreleased]

- Changes for the next release are available in development branches.

## [0.1.0-beta.1] - 2026-12-31

The first tagged version: the original code, with only the fixes it needs to install and start.

### Added

- Home page with the movies and halls, a movie page with showtimes and a seat map, and a tickets page.
- Chat with CineAgent, in a floating window and on its own page.

### Fixed

- Booking works. The portal sent the seats as an object, so the core API refused every booking with a 422.
- The production build works. It stopped at `/movie`, which read the URL's query outside a Suspense boundary.
- Next.js is updated to the newest 15.x release.
- The license link points to this repository.

### Known issues

- There is no sign-in: everyone is the same example user, and the browser calls the APIs directly. Run it locally only.
- The seat map doesn't refresh after a booking.
- Showtimes on the movie page can be shown in the wrong time zone.
- Movie posters come from a storage account that no longer allows public access.
- The edit button on a ticket does nothing.
- `npm audit` still reports advisories in packages that v0.1.0 replaces or updates.

<!-- e.g., -->
<!-- Unreleased -->
<!-- v2.0.0 -->
<!-- v1.1.0 -->
<!-- v1.0.0 -->
<!-- v0.0.1 -->

[Unreleased]: https://github.com/dileepadev/cinewave-demo-portal/branches
[0.1.0-beta.1]: https://github.com/dileepadev/cinewave-demo-portal/releases/tag/v0.1.0-beta.1
