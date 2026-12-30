/**
 * Real product photos without a paid image service: the admin form shrinks the photo on the phone
 * and stores a small JPEG with the product row; pages load it from /api/market/image/<slug>.
 */
export const PHOTO_PREFIX = "data:image/jpeg;base64,";
/** About 110 KB of JPEG. */
export const PHOTO_MAX_CHARS = 150_000;
export const PHOTO_PATH = "/api/market/image/";

/** A stored photo: JPEG only, checked by its first bytes, bounded in size. */
export function isStoredPhoto(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= PHOTO_MAX_CHARS &&
    value.startsWith(`${PHOTO_PREFIX}/9j/`) &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(value.slice(PHOTO_PREFIX.length))
  );
}

/** Decoded photo, or null when the stored value is not one. */
export function photoBytes(value: unknown): Uint8Array<ArrayBuffer> | null {
  if (!isStoredPhoto(value)) return null;
  const binary = atob(value.slice(PHOTO_PREFIX.length));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** SQL expression for a product image: the photo's own URL instead of its data. Fixed text, no input. */
export const imageColumn = (alias = "") =>
  `case when ${alias}image like 'data:%' then '${PHOTO_PATH}' || ${alias}slug || '?v=' || left(md5(${alias}image), 8) else ${alias}image end`;
