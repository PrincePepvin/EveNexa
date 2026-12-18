const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isString = (value) => typeof value === 'string';

export const normalizeEmail = (email) =>
  isString(email) ? email.trim().toLowerCase() : '';

export const normalizeIndianMobile = (mobileNumber) => {
  if (!isString(mobileNumber)) return '';
  const compact = mobileNumber.trim().replace(/[\s-]/g, '');
  const nationalNumber = compact.startsWith('+91') ? compact.slice(3) : compact;
  return /^[6-9]\d{9}$/.test(nationalNumber) ? nationalNumber : '';
};

export const indianMobileAliases = (nationalNumber) => [
  nationalNumber,
  `+91${nationalNumber}`,
  `+91 ${nationalNumber}`,
  `+91-${nationalNumber}`,
];

export const validatePassword = (password) =>
  isString(password) &&
  password.length >= 8 &&
  Buffer.byteLength(password, 'utf8') <= 72;

export const validateRegistration = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body is required' };
  }

  const fullName = isString(body.fullName) ? body.fullName.trim() : '';
  const email = normalizeEmail(body.email);
  const mobileNumber = normalizeIndianMobile(body.mobileNumber);

  if (!fullName || !email || !body.mobileNumber || !body.password || !body.confirmPassword) {
    return { error: 'Full name, email, mobile number, password, and confirmation are required' };
  }
  if (fullName.length > 100) return { error: 'Full name must be 100 characters or fewer' };
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: 'Enter a valid email address' };
  }
  if (!mobileNumber) return { error: 'Enter a valid Indian mobile number' };
  if (!validatePassword(body.password)) {
    return { error: 'Password must be 8 to 72 bytes' };
  }
  if (body.password !== body.confirmPassword) {
    return { error: 'Password confirmation does not match' };
  }

  return {
    value: { fullName, email, mobileNumber, password: body.password },
  };
};

export const validateLogin = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Email and password are required' };
  }

  const email = normalizeEmail(body.email);
  if (!email || !body.password) return { error: 'Email and password are required' };
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: 'Enter a valid email address' };
  }
  if (!isString(body.password) || Buffer.byteLength(body.password, 'utf8') > 72) {
    return { error: 'Invalid email or password' };
  }

  return { value: { email, password: body.password } };
};

export const validatePasswordReset = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Reset token and new password are required' };
  }
  if (typeof body.token !== 'string' || !/^[a-f\d]{64}$/i.test(body.token)) {
    return { error: 'Reset token is invalid or expired' };
  }
  if (!validatePassword(body.password)) {
    return { error: 'Password must be 8 to 72 bytes' };
  }
  if (body.password !== body.confirmPassword) {
    return { error: 'Password confirmation does not match' };
  }

  return { value: { token: body.token, password: body.password } };
};
