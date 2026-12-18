# EveNexa backend

## Configuration

Copy `.env.example` to `.env` and set `MONGODB_URI`, `JWT_SECRET`, and
`JWT_EXPIRES_IN`. `JWT_SECRET` must contain at least 32 bytes.
`JWT_EXPIRES_IN` accepts a positive integer followed by `s`, `m`, `h`, or `d`
(for example, `1h`). Do not commit `.env`.

The API connects to the `evenexa` MongoDB database. Customer records are
stored in its `users` collection.

## Authentication endpoints

All endpoints are under `/api`:

| Method | Path | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public customer registration |
| POST | `/auth/login` | Customer login |
| POST | `/auth/admin/login` | Admin login |
| POST | `/auth/forgot-password` | Public; requires email delivery configuration |
| POST | `/auth/reset-password` | Public; consumes a one-time reset token |
| POST | `/auth/logout` | Authenticated |
| GET | `/customer/auth/me` | Customer JWT |
| GET | `/admin/auth/me` | Admin JWT |

Protected requests use `Authorization: Bearer <token>`. Admin registration is
not public. To bootstrap the first admin, configure the environment and run
`npm run create-admin` from `backend/`; enter credentials at the interactive
prompts. The password is not echoed or placed in command-line arguments. The
command refuses to run once an admin exists.

Access tokens are stateless. Logout does not revoke a token on the server;
clients must discard it, and it remains valid until its configured expiration.
Changing a user's role or deactivating an account takes effect on the next
protected request because authorization is checked against the database.

Password reset tokens are random, stored only as SHA-256 hashes, and expire
after one hour. Email delivery is intentionally unavailable until an email
provider is configured; forgot-password responds with HTTP 503 rather than
claiming an email was sent. Phase 6 should implement the existing
`passwordResetEmail` service adapter to deliver the token without returning it
to API clients.

Login, registration, and password reset requests are rate limited per process.
For multi-instance production deployments, configure a shared rate-limit store
and configure Express proxy trust only for known trusted proxies.

## Checks

Run the isolated tests with `npm test`. They do not connect to MongoDB or write
test accounts to the configured database.
