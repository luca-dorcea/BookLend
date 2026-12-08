import jwt from "jsonwebtoken";

export const COOKIE_NAME = "booklend_token";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.COOKIE_SECURE === "true",
};

export function startSession(res, user) {
  const token = jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "2h",
  });
  const { exp } = jwt.decode(token);
  res.cookie(COOKIE_NAME, token, { ...COOKIE_OPTIONS, expires: new Date(exp * 1000) });
  return token;
}

export function endSession(res) {
  res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
}
