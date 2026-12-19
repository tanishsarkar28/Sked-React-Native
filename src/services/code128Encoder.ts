/**
 * Pure TypeScript Code 128 (Subset B) Barcode Encoder.
 *
 * Implements ISO/IEC 15417 specification without external dependencies.
 * Capable of rendering CODE128 barcodes readable by hardware laser turnstile scanners.
 */

const PATTERNS: string[] = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
];

const START_B = 104;
const STOP = 106;
const QUIET_ZONE_MODULES = 10;

export function encodeCode128B(text: string): boolean[] {
  const clean = text.trim() || '0000';
  const values: number[] = [START_B];

  for (let i = 0; i < clean.length; i++) {
    const code = Math.max(0, Math.min(95, clean.charCodeAt(i) - 32));
    values.push(code);
  }

  // Checksum: (Start + sum(pos * code)) % 103
  let checksum = values[0];
  for (let i = 1; i < values.length; i++) {
    checksum += i * values[i];
  }
  values.push(checksum % 103);
  values.push(STOP);

  const modules: boolean[] = [];

  for (let i = 0; i < QUIET_ZONE_MODULES; i++) {
    modules.push(false);
  }

  for (const patternIndex of values) {
    const pat =
      patternIndex >= 0 && patternIndex < PATTERNS.length
        ? PATTERNS[patternIndex]
        : PATTERNS[0];
    let isBar = true;
    for (let p = 0; p < pat.length; p++) {
      const width = parseInt(pat[p], 10) || 1;
      for (let w = 0; w < width; w++) {
        modules.push(isBar);
      }
      isBar = !isBar;
    }
  }

  for (let i = 0; i < QUIET_ZONE_MODULES; i++) {
    modules.push(false);
  }

  return modules;
}
