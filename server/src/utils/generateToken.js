import jwt from 'jsonwebtoken';

export const TOKEN_COOKIE = 'token';

// Cookie settings shared by set and clear: browsers only delete a cookie
// when these match the ones it was set with.
const cookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true, // not readable from JavaScript, so XSS can't steal it
    secure: isProduction, // HTTPS only in production
    // 'none' lets a frontend on another domain send it (requires secure);
    // 'lax' is safer when frontend and API share a site, as in development
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  };
};

export const signToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set');
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// Sign a token for the user and send it as an httpOnly cookie
export const sendTokenCookie = (res, userId) => {
  const token = signToken(userId);
  // Expire the cookie when the token expires, so the two stay in sync
  const { exp } = jwt.decode(token);

  res.cookie(TOKEN_COOKIE, token, {
    ...cookieOptions(),
    expires: new Date(exp * 1000),
  });
  return token;
};

// Remove the auth cookie (logout)
export const clearTokenCookie = (res) => {
  res.clearCookie(TOKEN_COOKIE, cookieOptions());
};
