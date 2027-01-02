// Area IDs follow atlas.js. Only these shared spaces allow public check-ins.
export const publicAreas = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const activities = ['Here', 'Open to meet', 'Study group', 'Playing football', 'Campus event'];
export const nickname = s => typeof s === 'string' ? s.replace(/[^\p{L}\p{M}\p{N} ._-]/gu,'').trim().slice(0,18) : '';
export const maxTime = 15 * 60 * 1000;
