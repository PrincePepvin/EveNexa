import jwt from 'jsonwebtoken';

const JWT_ISSUER = 'evenexa-api';
const JWT_AUDIENCE = 'evenexa-client';

export const getJwtConfig = () => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN;

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 bytes');
  }

  if (!expiresIn || !/^[1-9]\d{0,3}[smhd]$/.test(expiresIn)) {
    throw new Error('JWT_EXPIRES_IN must be a positive duration such as 1h');
  }

  return { secret, expiresIn };
};

export const createAccessToken = (userId) => {
  const { secret, expiresIn } = getJwtConfig();
  return jwt.sign({}, secret, {
    algorithm: 'HS256',
    audience: JWT_AUDIENCE,
    expiresIn,
    issuer: JWT_ISSUER,
    subject: String(userId),
  });
};

export const verifyAccessToken = (token) => {
  const { secret } = getJwtConfig();
  return jwt.verify(token, secret, {
    algorithms: ['HS256'],
    audience: JWT_AUDIENCE,
    issuer: JWT_ISSUER,
  });
};
