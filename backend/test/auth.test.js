import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import bcrypt from 'bcryptjs';
import app from '../src/app.js';
import User from '../src/models/User.js';
import {
  loginAdmin,
  loginCustomer,
  registerCustomer,
  resetPassword,
} from '../src/controllers/authController.js';
import { authenticate, authorizeRoles } from '../src/middleware/authenticate.js';
import {
  indianMobileAliases,
  normalizeIndianMobile,
  validateLogin,
  validatePasswordReset,
  validateRegistration,
} from '../src/utils/authValidation.js';
import { createAccessToken } from '../src/utils/jwt.js';

process.env.JWT_SECRET = 'test-secret-that-is-at-least-thirty-two-bytes';
process.env.JWT_EXPIRES_IN = '1h';

afterEach(() => mock.restoreAll());

const response = () => ({
  statusCode: 200,
  body: undefined,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

const call = async (handler, body = {}, headers = {}) => {
  const res = response();
  let nextError;
  await handler(
    {
      body,
      get: (name) => headers[name.toLowerCase()],
    },
    res,
    (error) => {
      nextError = error;
    },
  );
  if (nextError) throw nextError;
  return res;
};

const registrationBody = {
  fullName: 'Test Customer',
  email: ' CUSTOMER@example.com ',
  mobileNumber: '+91 98765-43210',
  password: 'secure-pass-123',
  confirmPassword: 'secure-pass-123',
};

const fakeUser = (overrides = {}) => ({
  _id: '507f1f77bcf86cd799439011',
  fullName: 'Test Customer',
  email: 'customer@example.com',
  mobileNumber: '9876543210',
  role: 'customer',
  isActive: true,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  comparePassword: async (password) => password === 'secure-pass-123',
  ...overrides,
});

test('valid customer registration normalizes fields and returns only safe data', async () => {
  const created = fakeUser();
  mock.method(User, 'findOne', async () => null);
  mock.method(User, 'create', async (input) => {
    assert.equal(input.role, 'customer');
    assert.equal(input.email, 'customer@example.com');
    assert.equal(input.mobileNumber, '9876543210');
    assert.equal(input.password, registrationBody.password);
    return created;
  });

  const res = await call(registerCustomer, registrationBody);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.user.email, 'customer@example.com');
  assert.equal('password' in res.body.user, false);
  assert.equal('passwordHash' in res.body.user, false);
});

test('duplicate customer registration is rejected', async () => {
  mock.method(User, 'findOne', async () => fakeUser());
  const res = await call(registerCustomer, registrationBody);
  assert.equal(res.statusCode, 409);
});

test('registration rejects invalid email, missing values, and mismatched passwords', () => {
  assert.equal(validateRegistration({ ...registrationBody, email: 'invalid' }).error, 'Enter a valid email address');
  assert.match(validateRegistration({ fullName: 'Only name' }).error, /required/);
  assert.match(validateRegistration({ ...registrationBody, confirmPassword: 'different' }).error, /does not match/);
});

test('mobile normalization prevents equivalent Indian number formats', () => {
  assert.equal(normalizeIndianMobile(' +91 98765-43210 '), '9876543210');
  assert.deepEqual(indianMobileAliases('9876543210'), [
    '9876543210',
    '+919876543210',
    '+91 9876543210',
    '+91-9876543210',
  ]);
  assert.equal(normalizeIndianMobile('12345'), '');
});

test('customer login accepts valid credentials and rejects incorrect passwords', async () => {
  const user = fakeUser();
  mock.method(User, 'findOne', () => ({ select: async () => user }));

  const success = await call(loginCustomer, {
    email: user.email,
    password: 'secure-pass-123',
  });
  assert.equal(success.statusCode, 200);
  assert.ok(success.body.token);
  assert.equal('password' in success.body.user, false);

  mock.restoreAll();
  mock.method(User, 'findOne', () => ({ select: async () => user }));
  const failure = await call(loginCustomer, {
    email: user.email,
    password: 'incorrect-password',
  });
  assert.equal(failure.statusCode, 401);
});

test('login rejects inactive accounts and admin accounts on customer login', async () => {
  const inactive = fakeUser({ isActive: false });
  mock.method(User, 'findOne', () => ({ select: async () => inactive }));
  assert.equal((await call(loginCustomer, { email: inactive.email, password: 'secure-pass-123' })).statusCode, 401);

  mock.restoreAll();
  const admin = fakeUser({ role: 'admin' });
  mock.method(User, 'findOne', () => ({ select: async () => admin }));
  assert.equal((await call(loginCustomer, { email: admin.email, password: 'secure-pass-123' })).statusCode, 401);
});

test('admin login checks the admin role', async () => {
  const admin = fakeUser({ role: 'admin' });
  mock.method(User, 'findOne', () => ({ select: async () => admin }));
  assert.equal((await call(loginAdmin, { email: admin.email, password: 'secure-pass-123' })).statusCode, 200);
});

test('login validation rejects invalid emails and missing credentials', () => {
  assert.equal(validateLogin({ email: 'invalid', password: 'x' }).error, 'Enter a valid email address');
  assert.equal(validateLogin({ email: 'person@example.com' }).error, 'Email and password are required');
});

test('valid JWT resolves the database role and authorization blocks customers from admin access', async () => {
  const user = fakeUser();
  mock.method(User, 'findById', () => ({ select: async () => user }));
  const token = createAccessToken(user._id);
  const res = response();
  const req = { get: () => `Bearer ${token}` };
  let nextCalled = false;

  await authenticate(
    req,
    res,
    () => {
      nextCalled = true;
    },
  );
  assert.equal(nextCalled, true);
  assert.deepEqual(req.auth, { userId: user._id, role: 'customer' });

  const forbidden = response();
  authorizeRoles('admin')({ auth: { role: 'customer' } }, forbidden, () => {
    assert.fail('Customer should not be authorized');
  });
  assert.equal(forbidden.statusCode, 403);
});

test('invalid and expired JWTs are rejected', async () => {
  const invalid = response();
  await authenticate({ get: () => 'Bearer not-a-jwt' }, invalid, assert.fail);
  assert.equal(invalid.statusCode, 401);

  const expired = response();
  const jwt = await import('jsonwebtoken');
  const token = jwt.default.sign(
    { exp: Math.floor(Date.now() / 1000) - 1 },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', issuer: 'evenexa-api', audience: 'evenexa-client', subject: '507f1f77bcf86cd799439011' },
  );
  await authenticate({ get: () => `Bearer ${token}` }, expired, assert.fail);
  assert.equal(expired.statusCode, 401);
  assert.match(expired.body.error, /expired/);
});

test('password reset requires a well-formed token and matching valid password', () => {
  assert.equal(validatePasswordReset({ token: 'bad', password: 'secure-pass-123', confirmPassword: 'secure-pass-123' }).error, 'Reset token is invalid or expired');
  assert.equal(validatePasswordReset({ token: 'a'.repeat(64), password: 'secure-pass-123', confirmPassword: 'different' }).error, 'Password confirmation does not match');
});

test('password reset hashes the replacement password and atomically consumes the token', async () => {
  let update;
  let filter;
  mock.method(User, 'findOneAndUpdate', async (query, updateDocument) => {
    filter = query;
    update = updateDocument;
    return fakeUser();
  });
  const token = 'b'.repeat(64);
  const res = await call(resetPassword, {
    token,
    password: 'new-secure-pass-456',
    confirmPassword: 'new-secure-pass-456',
  });

  assert.equal(res.statusCode, 200);
  assert.equal(filter.passwordResetTokenHash.length, 64);
  assert.ok(filter.passwordResetExpiresAt.$gt instanceof Date);
  assert.equal(await bcrypt.compare('new-secure-pass-456', update.$set.password), true);
  assert.equal(await bcrypt.compare('secure-pass-123', update.$set.password), false);
  assert.deepEqual(Object.keys(update.$unset).sort(), ['passwordResetExpiresAt', 'passwordResetTokenHash']);
});

test('expired or previously consumed reset token is rejected', async () => {
  mock.method(User, 'findOneAndUpdate', async () => null);
  const res = await call(resetPassword, {
    token: 'c'.repeat(64),
    password: 'new-secure-pass-456',
    confirmPassword: 'new-secure-pass-456',
  });
  assert.equal(res.statusCode, 400);
});

test('forgot password reports unavailable delivery without claiming an email was sent', async () => {
  const { forgotPassword } = await import('../src/controllers/authController.js');
  const res = await call(forgotPassword, { email: 'customer@example.com' });
  assert.equal(res.statusCode, 503);
  assert.match(res.body.error, /not configured/);
});

test('mounted API preserves health and rejects unauthenticated admin access', async () => {
  const server = app.listen(0);
  try {
    const address = server.address();
    const origin = `http://127.0.0.1:${address.port}`;
    const health = await fetch(`${origin}/api/health`);
    const admin = await fetch(`${origin}/api/admin/auth/me`);
    const adminRegistration = await fetch(`${origin}/api/admin/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'anything' }),
    });

    assert.equal(health.status, 200);
    assert.equal(admin.status, 401);
    assert.equal(adminRegistration.status, 404);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
