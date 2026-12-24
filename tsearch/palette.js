// The twelve cluster colors of the original map, in its order, then twelve quieter ones for the smaller clusters. The rest are gray. Names carry the meaning, not color alone.
export const HUES = ['#4fc3f7', '#f06292', '#aed581', '#ffd54f', '#ba68c8', '#4dd0e1', '#ff8a65', '#81c784', '#e57373', '#9575cd', '#fff176', '#a1887f', '#64b5f6', '#4db6ac', '#ffb74d', '#ce93d8', '#dce775', '#7986cb', '#f48fb1', '#80cbc4', '#ffab91', '#90caf9', '#c5e1a5', '#bcaaa4'], REST = '#5f7482';
export const hue = c => HUES[c] || REST;
/** The same color, deep enough to stand on a light page. */
export const onPaper = c => '#' + [1, 3, 5].map(k => Math.round(parseInt(c.slice(k, k + 2), 16) * 0.58).toString(16).padStart(2, '0')).join('');
