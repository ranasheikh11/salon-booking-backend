const DUMMY_PATTERNS = [
  /^01[3-9](\d)\1{7}$/, // e.g. 01700000000, 01711111111
  /^01[3-9](01234567|98765432|87654321)$/,
];

export function isFakePhonePattern(phone = '') {
  const clean = String(phone).trim();
  if (!/^01[3-9]\d{8}$/.test(clean)) return false;
  return DUMMY_PATTERNS.some((rx) => rx.test(clean));
}
