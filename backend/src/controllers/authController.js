import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import {
  isPasswordResetEmailConfigured,
  sendPasswordResetEmail,
} from '../services/passwordResetEmail.js';
import {
  indianMobileAliases,
  normalizeEmail,
  validateLogin,
  validatePasswordReset,
  validateRegistration,
} from '../utils/authValidation.js';
import { createAccessToken } from '../utils/jwt.js';

const INVALID_CREDENTIALS = 'Invalid email or password';
const RESET_RESPONSE = {
  message: 'If an account exists, password reset instructions will be sent.',
};

const safeUser = (user) => ({
  id: String(user._id),
  fullName: user.fullName,
  email: user.email,
  mobileNumber: user.mobileNumber,
  role: user.role,
  createdAt: user.createdAt,
});

const sendValidationError = (res, error) =>
  res.status(400).json({ error });

const isDuplicateKeyError = (error) => error && error.code === 11000;

const findLoginUser = async (email) =>
  User.findOne({ email }).select('+password');

export const registerCustomer = async (req, res, next) => {
  const validation = validateRegistration(req.body);
  if (validation.error) return sendValidationError(res, validation.error);

  const { fullName, email, mobileNumber, password } = validation.value;

  try {
    const duplicate = await User.findOne({
      $or: [
        { email },
        ...indianMobileAliases(mobileNumber).map((value) => ({ mobileNumber: value })),
      ],
    });
    if (duplicate) {
      return res.status(409).json({ error: 'Email or mobile number is already registered' });
    }

    const user = await User.create({
      fullName,
      email,
      mobileNumber,
      password,
      role: 'customer',
    });
    return res.status(201).json({ user: safeUser(user) });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return res.status(409).json({ error: 'Email or mobile number is already registered' });
    }
    return next(error);
  }
};

const authenticateRole = (role) => async (req, res, next) => {
  const validation = validateLogin(req.body);
  if (validation.error) return sendValidationError(res, validation.error);

  try {
    const user = await findLoginUser(validation.value.email);
    if (
      !user ||
      user.isActive !== true ||
      user.role !== role ||
      !(await user.comparePassword(validation.value.password))
    ) {
      return res.status(401).json({ error: INVALID_CREDENTIALS });
    }

    const token = createAccessToken(user._id);
    return res.json({ token, user: safeUser(user) });
  } catch (error) {
    return next(error);
  }
};

export const loginCustomer = authenticateRole('customer');
export const loginAdmin = authenticateRole('admin');

export const forgotPassword = async (req, res, next) => {
  const email = normalizeEmail(req.body?.email);
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return sendValidationError(res, 'Enter a valid email address');
  }

  if (!isPasswordResetEmailConfigured()) {
    return res.status(503).json({ error: 'Password reset delivery is not configured' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user || user.isActive !== true) {
      return res.status(202).json(RESET_RESPONSE);
    }

    const token = randomBytes(32).toString('hex');
    user.passwordResetTokenHash = createHash('sha256').update(token).digest('hex');
    user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    try {
      await sendPasswordResetEmail({
        to: user.email,
        fullName: user.fullName,
        token,
      });
    } catch (error) {
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpiresAt = undefined;
      await user.save();
      return next(error);
    }

    return res.status(202).json(RESET_RESPONSE);
  } catch (error) {
    return next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  const validation = validatePasswordReset(req.body);
  if (validation.error) return sendValidationError(res, validation.error);

  const tokenHash = createHash('sha256')
    .update(validation.value.token)
    .digest('hex');

  try {
    const password = await bcrypt.hash(validation.value.password, 12);
    const user = await User.findOneAndUpdate(
      {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
      },
      {
        $set: { password },
        $unset: {
          passwordResetTokenHash: 1,
          passwordResetExpiresAt: 1,
        },
      },
      { new: true, runValidators: true },
    );

    if (!user) {
      return res.status(400).json({ error: 'Reset token is invalid or expired' });
    }
    return res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    return next(error);
  }
};

export const logout = (req, res) =>
  res.json({
    message: 'Logged out. Remove the token from the client; it remains valid until expiration.',
  });
