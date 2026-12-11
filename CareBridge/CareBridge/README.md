# CareBridge – Your Health, Our Priority

CareBridge is a fictional hospital appointment system for patients, doctors and administrators. Use fictional details only. A deployment intended for real patients needs a separate healthcare privacy, clinical, security and compliance review.

## Run the development demo

The download contains the built website and a standalone development server. Extract the ZIP, open a terminal in its `CareBridge` folder, and run the following command with Node.js 22.16 or newer. The bundled demo runs offline.

```sh
node release/demo.mjs
```

### Build and run from source

Use Node.js 22.16 or newer. From the project directory:

```sh
npm install
npm run build
npm run demo
```

Open [CareBridge](http://localhost:4300). Select **Login**, then **Patient**, **Doctor** or **Admin** in the development account selector. Each role opens a separate dashboard. You can also register a fictional patient to try the email-and-password flow. The selector requires no shared password. The local demo persists its database across restarts in `.local/carebridge.sqlite`.

## Run with MongoDB

1. Start Docker and run `docker compose up -d --wait`. The development compose file binds MongoDB to loopback, creates a named data volume and initializes a single-node replica set for transactions.
2. Copy `.env.example` to `.env`. The template selects MongoDB. Configure the connection URI and database name for your environment.
3. For a local development database with the three demo accounts, set `ENABLE_DEMO_ACCOUNTS=true`.
4. Run `npm install`, `npm run build` and `npm run dev`. Open the configured `APP_ORIGIN`.

The server creates the collections, indexes, fictional catalog and rolling availability on startup. `npm run seed:demo` seeds local demonstration users and appointments explicitly. The demo login selector also requires the development flag when the server is started. Rebuild after editing the frontend.

## Exploring the application

| Role | Example workflow |
| --- | --- |
| Patient | Search a specialist, select a day and time, review the fee, confirm the visit and download its receipt. Reschedule or cancel a future visit from the dashboard. |
| Doctor | View assigned patients, filter today's appointments, manage available time slots, update visit status and edit the clinical profile. |
| Admin | Review appointment activity, manage patients and clinicians, add or deactivate departments, and adjust schedules. |

Dates and times use Asia/Kolkata. Consultation fees are in INR. Booking confirmations and changes appear in the patient's notification list. Receipts are downloadable text files. The project contains a fictional testimonial section and clearly labels demo contact information.

## Authentication and recovery

The server hashes passwords with bcrypt. A signed JWT in an HTTP-only, SameSite cookie identifies a revocable database session. Production uses Secure cookies. Registration creates a patient, and privileged routes check the active account and assigned role. The booking and receipt APIs also check record ownership. Mutating API requests require a same-origin request header, and authentication routes have rate limits.

Configure `SMTP_URL` and `MAIL_FROM` for recovery email. Without SMTP, development writes recovery messages to the private `.local/outbox/` directory. Recovery links expire after 20 minutes, work once, and revoke previous sessions. A doctor added by an administrator can use password recovery to set the first password.

## Database and appointment consistency

- `users` stores identity and role. `patients.userId` and the doctor account's `doctorId` link accounts to profiles.
- `doctors.departmentId` assigns each clinician to a department. Each availability slot records a doctor and a UTC start time, with a unique compound index on those fields.
- `appointments` stores the patient, chosen slot, doctor, department, fee snapshot, status and booking ID. A partial unique index on doctor and start time applies to reserved appointments.
- A transaction claims a free slot, creates its appointment and records a notification. A conflicting reservation returns HTTP 409. Rescheduling reserves the new slot and releases the old one in the same transaction. Cancellation preserves history while releasing the time.
- `notifications`, `sessions`, `resets` and `meta` store updates, revocable sessions, hashed one-time tokens and seed markers respectively.

## Tests

```sh
npm test
```

The integration suite exercises authentication, authorization, account recovery, simultaneous reservations, ownership checks, cancellation, rescheduling rollback, slot management, notifications, receipts and persistence. It runs against a fresh disk-backed SQLite database by default. To test the MongoDB driver, set `TEST_MONGO_URI` to a development replica set URI before running the suite. The suite creates and drops its own randomly named database.

## Configuration

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Set to `development` locally. Production disables development accounts and the local database adapter. |
| `PORT`, `APP_ORIGIN` | Listening port and browser origin. The development default is http://localhost:4300. |
| `MONGO_URI`, `MONGO_DATABASE` | Replica-set connection and application database. Use a dedicated, authenticated database for deployment. |
| `DB_DRIVER` | `mongo` for MongoDB. The local demo command selects `local` explicitly. |
| `ENABLE_DEMO_ACCOUNTS` | Enables fictional development accounts when set to `true`. |
| `JWT_SECRET` | Private signing secret of at least 32 bytes. Local development generates one if omitted. |
| `SMTP_URL`, `MAIL_FROM` | Recovery email transport and sender. |
| `TRUST_PROXY_HOPS` | Configure only for a known reverse-proxy topology. |

To deploy the Node application, build the frontend and run `npm start` on a Node.js host behind HTTPS with a MongoDB replica set. Use a separate database, an HTTPS origin, a strong private signing secret and SMTP. Serve the React client and API from the same origin. The demo compose setup is for local development.

## Project layout

```text
client/       React screens, navigation, dashboards and Tailwind styles
server/       Express routes, authentication, data adapters and seeds
shared/       Fictional doctor and department catalog, date helpers
public/       Visual assets
tests/        API integration suite
compose.yaml  Development MongoDB replica set
.env.example  Environment template
```

Keep `.env`, `.local/`, recovery messages, live databases and credentials private.

