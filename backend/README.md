# CarePoint Backend

The CarePoint backend uses Express 5, Prisma, PostgreSQL, and Firebase Admin
SDK. Firebase Authentication remains the frontend identity provider.

## Installation

Open a terminal in this folder:

```powershell
cd "C:\finddoctor  with backend\backend"
npm install
```

Create a local `.env` file with the environment variables described below. Keep
it, service-account files, and private keys out of source control.

## Environment

Required:

- `DATABASE_URL`: PostgreSQL connection string used by Prisma.
- Firebase Admin credentials, using either:
  - `FIREBASE_SERVICE_ACCOUNT_PATH`: path to a private service-account JSON
    file; or
  - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and
    `FIREBASE_PRIVATE_KEY`. Newlines in the private key may be written as `\n`.

Optional:

- `SUPER_ADMIN_EMAILS`: comma-separated email allowlist for creating Super
  Admin accounts.
- `PORT`: HTTP port; defaults to `5000`.
- `FRONTEND_URL`: allowed frontend origin; defaults to
  `http://localhost:5173`.
- `NODE_ENV`: controls logging and production error responses.

Never put Firebase private credentials in the frontend or commit credentials.
If Firebase Admin is not configured, protected requests return
`FIREBASE_NOT_CONFIGURED`.

## PostgreSQL and Prisma

The Prisma schema is in `prisma/schema.prisma`. Validate and generate the
client with:

```powershell
npm run prisma:validate
npm run prisma:generate
```

The database must have the migrations corresponding to the checked-in schema
before the backend uses its Prisma models.

## Firebase Authentication

The frontend continues to sign users in with Firebase Authentication. It obtains
a Firebase ID token and sends it to protected endpoints:

```http
Authorization: Bearer <firebase_id_token>
```

The `authenticate` middleware verifies the token with Firebase Admin, including
revocation checking. Missing, invalid, expired, and revoked tokens receive a
`401` response. Token verification details are not returned to clients. The
Firebase UID from the verified token is the identity key; client-supplied user
IDs are not used to authenticate requests.

Authentication endpoints:

- `POST /api/auth/sync`: creates a CarePoint user for a new Firebase identity or
  refreshes the existing user's Firebase-backed email and name.
- `GET /api/auth/me`: returns the existing synchronized account. If the verified
  Firebase identity has no CarePoint record, it returns `404 USER_NOT_FOUND`
  without creating an account.
- `GET /api/users/me`: reads the authenticated user's profile.
- `PATCH /api/users/me`: updates only the authenticated user's allowed profile
  fields.

Email-based linking to an existing CarePoint account requires a verified
Firebase email. Ordinary sync never changes an existing account's role, status,
blocked flag, or ownership.

Use `/api/auth/me` for safe account lookup after Firebase sign-in or on page
reload. Account creation/bootstrap must be an explicit `POST /api/auth/sync`
request with the selected initial role (and provider type for a doctor
provider). A missing account must not be bootstrapped from browser-stored role
or approval data.

## Roles, account status, and provider type

Roles are `SUPER_ADMIN`, `USER`, `DOCTOR`, and `PHARMACY`. There is no HOSPITAL
role. New USER accounts default to `APPROVED`; new DOCTOR and PHARMACY accounts
start as `PENDING`. A requested role can select a role only during account
creation; the server validates and assigns that requested account type. Existing
roles are preserved, and mismatched role requests are rejected. Super Admin
creation is restricted to the server-side allowlist or a trusted Firebase
custom claim.

`APPROVED` and `PENDING` accounts can authenticate. Access is denied when
`status` is `REJECTED` or `BLOCKED`, or when `blocked` is `true`. Both blocking
fields remain enforced. Pending providers can authenticate and can be
authorized for private draft access by an applicable route's role/provider
middleware.

`providerType` is an additive field for DOCTOR accounts only, with values
`DOCTOR` and `HOSPITAL`. It can be supplied during initial DOCTOR account
creation. Pharmacy and USER accounts receive no provider type. Sync preserves
an existing value and rejects attempts to change or initially assign it to an
existing account. A DOCTOR account with a null provider type does not qualify
for either provider type's permissions. Existing DOCTOR accounts are not
classified automatically. No provider-type correction endpoint exists in this
phase; corrections require a separately authorized Super Admin operation.

The user response includes `providerType` (or `null`) in addition to the
existing user fields.

## Protected route patterns

Use authentication first, then role or provider authorization. Resource-owner
checks must resolve the resource owner from trusted server-side data, not from a
client-provided owner field:

```js
router.get(
  '/admin/reports',
  authenticate,
  requireRole('super_admin'),
  getReports
)

router.get(
  '/provider/draft',
  authenticate,
  requireProviderType('DOCTOR'),
  loadDraftFromDatabase,
  requireOwner((req) => req.draft.ownerUserId),
  getDraft
)
```

The second example illustrates middleware composition. Provider-specific routes
must use the same authentication and server-side ownership checks.

## Doctor profile API

The doctor profile endpoints are available to authenticated accounts with
`role=DOCTOR` and `providerType=DOCTOR`. Hospital providers
(`role=DOCTOR`, `providerType=HOSPITAL`), pharmacy providers, users, and Super
Admins are not authorized for these endpoints. Pending doctors may manage
private drafts; rejected and blocked accounts remain denied by authentication.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/doctors/me` | Read the authenticated doctor's profile and existing related records. |
| `POST` | `/api/doctors/me` | Initialize a private draft; send `{}` or no body. |
| `PATCH` | `/api/doctors/me` | Update `bio`, `imageUrl`, and/or `consultationFee`. |
| `PATCH` | `/api/doctors/me/publication` | Set `{ "isPublic": true }` or `{ "isPublic": false }`. |

All four endpoints require `Authorization: Bearer <firebase_id_token>`.
`GET` does not create a profile; if setup is needed it returns `404` with
`DOCTOR_PROFILE_SETUP_REQUIRED`. Initializing a second profile returns `409`.
The backend assigns ownership from the authenticated CarePoint user; request
bodies cannot set ownership or account authorization fields.

Profile updates reject unknown and protected fields. `bio` is limited to 5,000
characters, `imageUrl` must be a valid HTTP(S) URL of at most 2,048 characters,
and `consultationFee` must be a nonnegative JSON number with at most two
decimal places and within the database decimal range. Optional fields may be
set to `null` to clear them. The profile update endpoint cannot change
`isPublic`.

Publishing requires an existing doctor profile and an owner whose current
account status is `APPROVED` and whose `blocked` flag is false. Pending doctors
can keep a draft private but receive `403 PROVIDER_APPROVAL_REQUIRED` when
requesting publication. Unpublishing does not require approval. Public
discovery endpoints and provider approval workflows are not implemented yet.

Successful responses use the standard envelope:

```json
{
  "success": true,
  "data": {
    "doctor": {
      "id": "doctor-cuid",
      "bio": "Profile description",
      "imageUrl": null,
      "consultationFee": "125.15",
      "isPublic": false,
      "specializations": [],
      "chambers": [],
      "qualifications": [],
      "experiences": [],
      "hospitalLinks": [],
      "createdAt": "2026-12-23T00:00:00.000Z",
      "updatedAt": "2026-12-23T00:00:00.000Z"
    }
  }
}
```

## Run and test

Start the backend:

```powershell
npm run dev
```

Health endpoint:

```text
GET http://localhost:5000/api/health
```

Run authentication and RBAC tests:

```powershell
npm test
```

Tests use mocked Firebase token verification; do not use real Firebase ID
tokens in tests.
