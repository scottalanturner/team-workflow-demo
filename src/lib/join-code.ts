// Join codes are what players type on their phones to enter a game.
// They skip characters that are easy to confuse when read off a projector:
// 0/O, 1/I/L, 5/S, 2/Z, 8/B.
export const JOIN_CODE_ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";
export const JOIN_CODE_LENGTH = 6;

export function generateJoinCode(random: () => number = Math.random): string {
  let code = "";
  for (let i = 0; i < JOIN_CODE_LENGTH; i++) {
    code += JOIN_CODE_ALPHABET[Math.floor(random() * JOIN_CODE_ALPHABET.length)];
  }
  return code;
}

// Accepts what a player typed ("ab c-d e f") and returns the code in canonical
// form, or null if it can't be a valid code.
export function normalizeJoinCode(input: string): string | null {
  const code = input.toUpperCase().replace(/[\s-]/g, "");
  if (code.length !== JOIN_CODE_LENGTH) return null;
  for (const ch of code) {
    if (!JOIN_CODE_ALPHABET.includes(ch)) return null;
  }
  return code;
}
