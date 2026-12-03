// Each image format starts with fixed "magic" bytes. Checking them tells us
// what a file really is, whatever type or name the client claimed.
const SIGNATURES = [
  { type: 'image/jpeg', ext: '.jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  {
    type: 'image/png',
    ext: '.png',
    test: (b) =>
      b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  // "RIFF" <4-byte size> "WEBP"
  {
    type: 'image/webp',
    ext: '.webp',
    test: (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP',
  },
];

/**
 * The real type of an image from its first bytes: { type, ext } for JPEG,
 * PNG or WebP, otherwise null.
 *
 * @example detectImageType(req.file.buffer) // { type: 'image/png', ext: '.png' }
 */
export const detectImageType = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  const match = SIGNATURES.find((s) => s.test(buffer));
  return match ? { type: match.type, ext: match.ext } : null;
};
