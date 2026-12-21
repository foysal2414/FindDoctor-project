# CarePoint

CarePoint is a frontend-only healthcare appointment and pharmacy demo built with React, Vite, Tailwind CSS, DaisyUI, and Firebase Authentication.

## Setup

1. Install Node.js (LTS) and run `npm install`.
2. Copy `.env.example` to `.env` and add a Firebase web-app configuration. Firebase Authentication must be configured for Email/Password and Google sign-in in the Firebase console. Set `VITE_SUPER_ADMIN_EMAILS` to a comma-separated allowlist of administrator emails.
3. Run `npm run dev`. Use `npm run build` and `npm run lint` to validate changes.

Only Firebase web-app configuration belongs in `VITE_` variables. Never add service-account credentials or other private keys to a frontend application.

## Demo limitations

Provider profiles, appointments, carts, orders, reviews, and other demo records are stored in the browser's `localStorage`. This is per-browser storage: it is not secure role authorization, is not shared across users or devices, and can be edited by the person using the browser. Firebase Authentication verifies identity only; it does not make locally stored role or profile data trustworthy.

Provider approval, prescription review, ordering, and symptom matching are illustrative demo workflows only. Symptom matching is not a diagnosis or medical advice, and prescription review is not a regulated pharmacy process. Do not use this app for real patient data, medical decisions, prescriptions, or transactions.

A production system needs a trusted backend and server-enforced authorization (for example, Firebase custom claims with appropriate security rules), validated business workflows, and compliance review. Never treat a client-side route guard as authorization.
