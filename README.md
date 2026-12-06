# Kambaz server — Chapter 6

Install the dependencies with `npm ci`. Copy `.env.example` to `.env` and set
`DATABASE_CONNECTION_STRING`, `SESSION_SECRET`, and `KAMBAZ_DEMO_PASSWORD`.
The example uses the local MongoDB database `kambaz`; an Atlas connection string
can be used instead. Keep the database password and session secret out of Git.

Run `npm run seed` once to import the demo data, then `npm start` to start the
server on port 4000. `npm run typecheck` checks the backend TypeScript code.

The import adds documents when their `_id` is absent. Repeating it leaves
existing documents and passwords unchanged, except that it fills empty or
missing `loginId` fields for the nine original demo user IDs. Those display IDs
come from the `zqian3-n/webdev-client` A5 People data. Nonempty login IDs are
preserved. It imports the original courses,
modules, assignments, and enrollments, plus three Lab 6 todos. The original JSON
files stay unchanged. The two original `nick_fury` records keep their IDs: the
faculty account keeps `nick_fury`, and the administrator uses `nick_fury_admin`
to satisfy the unique username requirement. All imported demo users initially
use the password chosen in `KAMBAZ_DEMO_PASSWORD`, stored as a password digest.

For a manual Compass import, the course, module, assignment, and enrollment JSON
files can be imported directly. Use `npm run seed` for users: their original JSON
omits passwords and contains a duplicate username. If users have already been
imported manually, use a fresh database or correct those records in Compass
before starting the server; existing documents are otherwise skipped, with only
the empty demo login IDs filled as described above.

The frontend origin is configured with `CLIENT_URL`. On a deployed server set
`SERVER_ENV=production`, `CLIENT_URL` to the frontend's HTTPS origin,
`SERVER_URL` to the backend hostname, and provide the database connection string
and a session secret in the hosting environment. Import the data once using
that same database connection string. No local Windows path is required.

Useful checks:

- `GET /lab6/status` reports the database connection state without credentials.
- `GET /lab6/todos` supports `?completed=true` and `?completed=false`.
- `GET /api/users` supports `?role=STUDENT` and `?name=Tony`.
- `GET /api/courses` returns the imported courses.

User queries omit passwords. Signup creates a student account. Signed-in users
can update their own profile and delete their own account; administrators can
manage users. Visitors cannot delete accounts, and ordinary users cannot delete
another account. Course enrollment through
the `/api/users/current/courses/:courseId` routes uses the signed-in session.
