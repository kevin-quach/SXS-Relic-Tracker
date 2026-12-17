/**
 * The admin page (/#/admin): where Settings (box counts, stat values) can be opened, after a password.
 *
 * Only the password's SHA-256 hash is kept here. To change the password, run
 *   node -e "console.log(require('crypto').createHash('sha256').update('NEW PASSWORD').digest('hex'))"
 * and paste the result below. This is a static site, so the check runs in the browser: it keeps visitors out
 * of Settings, but it is not real security. Anyone determined can get round it, and Settings only changes
 * their own browser anyway.
 */
export const ADMIN_PATH = '/admin';
export const ADMIN_PASSWORD_SHA256 = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'; // "1234"
