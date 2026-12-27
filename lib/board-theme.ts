/**
 * The one place board colours live. Spread onto every react-chessboard so all
 * boards (play, puzzles, lessons, study, analysis, landing) stay in step.
 */
export const BOARD_DARK = '#7d93d6';
export const BOARD_LIGHT = '#eef1fb';

export const boardTheme = {
  customDarkSquareStyle: { backgroundColor: BOARD_DARK },
  customLightSquareStyle: { backgroundColor: BOARD_LIGHT },
};
