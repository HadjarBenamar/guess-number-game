import { GuessFeedback } from '../types';

/**
 * Game Logic: Secret Generation, Obfuscation, Validation, Evaluation
 * Constraints:
 * - 4 distinct digits (0-9). 0 allowed anywhere.
 * - Secret never stored in plain sight.
 * - Feedback counts only:
 *   - greenCount = digits in secret in the correct place.
 *   - yellowCount = digits in secret in the wrong place.
 *   - Never return per-digit results.
 */

// Generate 4 unique random digits
export function generateSecret(): string {
  const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const result: string[] = [];
  while (result.length < 4) {
    const idx = Math.floor(Math.random() * digits.length);
    result.push(digits.splice(idx, 1)[0]);
  }
  return result.join('');
}

// Obfuscate secret so it is never plain text in localStorage or memory inspection
const SALT = 0x5a;
export function obfuscateSecret(secret: string): string {
  return btoa(
    secret
      .split('')
      .map((c) => String.fromCharCode(c.charCodeAt(0) ^ SALT))
      .join(''),
  );
}

export function deobfuscateSecret(obfuscated: string): string {
  try {
    return atob(obfuscated)
      .split('')
      .map((c) => String.fromCharCode(c.charCodeAt(0) ^ SALT))
      .join('');
  } catch {
    return '';
  }
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

// Validate a 4-digit guess
export function validateGuess(guess: string): ValidationResult {
  if (guess.length !== 4) {
    return { isValid: false, error: 'Guess must be 4 digits' };
  }
  if (!/^\d{4}$/.test(guess)) {
    return { isValid: false, error: 'Only digits 0-9 allowed' };
  }
  const unique = new Set(guess.split(''));
  if (unique.size !== 4) {
    return { isValid: false, error: 'Digits must all be different' };
  }
  return { isValid: true };
}

// Evaluate feedback counts ONLY: greenCount = correct position, yellowCount = wrong position
export function evaluateGuess(guess: string, secret: string): GuessFeedback {
  let greenCount = 0;
  let yellowCount = 0;

  for (let i = 0; i < 4; i++) {
    if (guess[i] === secret[i]) {
      greenCount++;
    } else if (secret.includes(guess[i])) {
      yellowCount++;
    }
  }

  return { greenCount, yellowCount };
}

export function isWinningGuess(feedback: GuessFeedback): boolean {
  return feedback.greenCount === 4;
}
