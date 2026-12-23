# CarePoint

CarePoint is a healthcare appointment and pharmacy demo built with React, Vite,
Tailwind CSS, DaisyUI, and Firebase Authentication. Real Firebase sessions now
load CarePoint account roles and status from the backend API; provider data and
the local demo experience remain browser-backed until their APIs are integrated.

## Setup

1. Install Node.js (LTS) and run `npm install`.
2. Copy `.env.example` to `.env` and add a Firebase web-app configuration. Firebase Authentication must be configured for Email/Password and Google sign-in in the Firebase console. Set `VITE_SUPER_ADMIN_EMAILS` to a comma-separated allowlist of administrator emails.
3. Run `npm run dev`. Use `npm run build` and `npm run lint` to validate changes.

Only Firebase web-app configuration and the backend API base URL belong in
`VITE_` variables. Set `VITE_API_BASE_URL` to the backend API root including
`/api` (local development default: `http://localhost:5000/api`). Never add
service-account credentials, database URLs, or private keys to a frontend
application.

## Demo limitations

Provider profiles, appointments, carts, orders, reviews, and other demo records
are stored in the browser's `localStorage`. This is per-browser storage: it is
not shared across users or devices, and can be edited by the person using the
browser. LocalStorage roles and statuses remain for demo functionality only;
real authenticated sessions use the backend profile for role and account state.

Firebase sign-in is followed by backend account lookup. Registration synchronizes
the new account; an existing Firebase account without a CarePoint database
profile must explicitly confirm first-time setup. `GET /api/auth/me` is
read-only and returns `404` for an unknown account. The frontend does not use a
local role as a fallback if backend authentication or account lookup fails.

Admin provider approval, role management, and user blocking still use
LocalStorage and are not backend-integrated. They do not update PostgreSQL and
must not be treated as production authorization or approval workflows.

Provider approval, prescription review, ordering, and symptom matching are illustrative demo workflows only. Symptom matching is not a diagnosis or medical advice, and prescription review is not a regulated pharmacy process. Do not use this app for real patient data, medical decisions, prescriptions, or transactions.

A production system needs a trusted backend and server-enforced authorization (for example, Firebase custom claims with appropriate security rules), validated business workflows, and compliance review. Never treat a client-side route guard as authorization.
