// Better Auth error codes -> messages shown on the login page.
// Look codes up with Object.hasOwn: the Google error code comes from the URL.

const GENERIC = "Došlo je do greške. Pokušajte ponovo.";

const emailMessages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD:
    "Pogrešan email ili lozinka. Ako ste se registrovali preko Google-a, koristite dugme ispod.",
  USER_ALREADY_EXISTS:
    "Korisnik sa ovim email-om već postoji. Prijavite se lozinkom ili preko Google-a.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "Korisnik sa ovim email-om već postoji. Prijavite se lozinkom ili preko Google-a.",
  INVALID_EMAIL: "Unesite ispravan email.",
  PASSWORD_TOO_SHORT: "Lozinka mora imati najmanje 8 karaktera.",
  // sign-in of an unverified user; sendOnSignIn has just emailed a new link
  EMAIL_NOT_VERIFIED:
    "Email još nije potvrđen. Poslali smo vam novi link za potvrdu – proverite inbox.",
  // our own checks in the sign-in / sign-up actions (actions.ts)
  NAME_TOO_SHORT: "Ime mora imati najmanje 2 karaktera.",
  TOO_MANY_REQUESTS:
    "Previše pokušaja. Sačekajte nekoliko sekundi i pokušajte ponovo.",
};

// Errors from the URL: Google sign-in (/login?error=<code>) and the email
// verification link (/account?error=<code>, forwarded to /login by the proxy).
const oauthMessages: Record<string, string> = {
  INVALID_TOKEN: "Link za potvrdu nije ispravan. Prijavite se da dobijete novi.",
  TOKEN_EXPIRED: "Link za potvrdu je istekao. Prijavite se da dobijete novi.",
  USER_NOT_FOUND: "Nalog za ovaj link ne postoji. Registrujte se ponovo.",
  access_denied: "Prijava preko Google-a je otkazana.",
  account_not_linked:
    "Nalog sa ovim email-om već postoji. Prijavite se email-om i lozinkom.",
};

export function emailAuthErrorMessage(code: string | undefined) {
  return code && Object.hasOwn(emailMessages, code) ? emailMessages[code] : GENERIC;
}

export function oauthErrorMessage(code: string) {
  return Object.hasOwn(oauthMessages, code)
    ? oauthMessages[code]
    : "Prijava preko Google-a nije uspela. Pokušajte ponovo.";
}
