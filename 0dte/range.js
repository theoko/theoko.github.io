// How sure an average is. No DOM.
/** Student's t for a 95% range. Few values need a wider one than 1.96 standard errors: with 10 values it is 2.26, with 5 it is 2.78. */
const T95 = [null, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093];
export const t95 = free => T95[free] ?? 1.96 + 2.4 / free;
/** The 95% range of a mean, from the standard deviation of `n` values. */
export function range(mean, sd, n) { const half = sd > 0 && n > 1 ? t95(n - 1) * sd / Math.sqrt(n) : 0; return [mean - half, mean + half]; }
