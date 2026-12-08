import { Secret, TOTP } from "otpauth";
import QRCode from "qrcode";

function createTotp(secret, email) {
  return new TOTP({ issuer: "BookLend", label: email, secret: Secret.fromBase32(secret) });
}

export function newSecret() {
  return new Secret({ size: 20 }).base32;
}

export function qrCode(secret, email) {
  return QRCode.toDataURL(createTotp(secret, email).toString(), { width: 220 });
}

export function isValidCode(secret, email, code) {
  const token = String(code ?? "").replace(/\s/g, "");
  return createTotp(secret, email).validate({ token, window: 1 }) !== null;
}
