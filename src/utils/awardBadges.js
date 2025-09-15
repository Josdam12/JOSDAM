export function evaluateBadges({ percentage, timeTaken }) {
  const earned = [];

  if (percentage === 100) {
    earned.push("top_scorer");
  } else if (percentage >= 80 && timeTaken < 600) {
    earned.push("fast_thinker");
  } else if (percentage >= 70 && percentage < 100) {
    earned.push("improver");
  } else if (percentage >= 50 && timeTaken > 1200) {
    earned.push("survivor");
  }

  return earned;
}
