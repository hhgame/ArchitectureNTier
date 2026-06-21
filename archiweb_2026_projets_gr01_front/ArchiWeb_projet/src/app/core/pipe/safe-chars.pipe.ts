import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe Angular de formatage pour nettoyer et réparer les caractères mal encodés.
 * * @description
 * Ce pipe tente de détecter et de corriger les problèmes de double encodage UTF-8 
 * (fréquents avec certaines API backends renvoyant des caractères corrompus comme "Ã©" au lieu de "é").
 * Il peut être utilisé directement dans les templates HTML via `{{ valeur | safeChars }}`.
 */
@Pipe({
  name: 'safeChars',
  standalone: true,
})
export class SafeCharsPipe implements PipeTransform {
  /**
   * Transforme et répare une chaîne de caractères potentiellement mal encodée.
   * * @description
   * Convertit la valeur en chaîne, vérifie si elle semble mal encodée, 
   * puis tente de la décoder via `TextDecoder` (et `decodeURIComponent` en solution de repli).
   * * @param {unknown} value La valeur brute à traiter (généralement une chaîne).
   * @returns {string} La chaîne nettoyée et correctement encodée, ou une chaîne vide.
   */
  transform(value: unknown): string {
    const raw = String(value ?? '').trim();

    if (!raw) {
      return '';
    }

    if (!this.looksMisencoded(raw)) {
      return raw;
    }

    try {
      const bytes = Uint8Array.from(
        Array.from(raw).map((char) => char.charCodeAt(0) & 0xff),
      );
      const decoded = new TextDecoder('utf-8').decode(bytes);

      if (!decoded.includes('\uFFFD')) {
        return decoded;
      }
    } catch {
      // Fallback handled below.
    }

    try {
      return decodeURIComponent(escape(raw));
    } catch {
      return raw;
    }
  }

  /**
   * Vérifie si la chaîne contient des séquences typiques d'un mauvais encodage UTF-8.
   * * @private
   * @param {string} value La chaîne de caractères à tester.
   * @returns {boolean} True si des caractères suspects (ex: \u00C3 ou \u00C2) sont détectés.
   */
  private looksMisencoded(value: string) {
    return value.includes('\u00C3') || value.includes('\u00C2');
  }
}