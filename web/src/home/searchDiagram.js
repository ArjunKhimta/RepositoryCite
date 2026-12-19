export const CHUNK_POINTS = Object.freeze([
  [10, 22],
  [18, 60],
  [26, 34],
  [32, 74],
  [40, 16],
  [44, 54],
  [50, 82],
  [54, 28],
  [58, 64],
  [66, 34],
  [70, 16],
  [72, 58],
  [76, 78],
  [80, 30],
  [84, 62],
  [88, 20],
  [90, 46],
  [22, 84],
  [12, 44],
  [36, 40],
  [57, 47],
  [72, 44],
]);

export const QUESTION_POINT = Object.freeze([64, 46]);

export const NEAREST_COUNT = 5;

export const FIELD_HEIGHT_PER_WIDTH = 0.75;

export const POP_STAGGER_MILLISECONDS = 25;

function offsetFromQuestion(point) {
  return {
    across: point[0] - QUESTION_POINT[0],
    down: (point[1] - QUESTION_POINT[1]) * FIELD_HEIGHT_PER_WIDTH,
  };
}

function distanceFromQuestion(point) {
  const offset = offsetFromQuestion(point);
  return Math.hypot(offset.across, offset.down);
}

export function nearestPointIndexes() {
  return CHUNK_POINTS.map((point, index) => ({ index, distance: distanceFromQuestion(point) }))
    .sort((first, second) => first.distance - second.distance)
    .slice(0, NEAREST_COUNT)
    .map((point) => point.index);
}

export function linksToNearest() {
  return nearestPointIndexes().map((index) => {
    const offset = offsetFromQuestion(CHUNK_POINTS[index]);
    const radians = Math.atan2(offset.down, offset.across);
    return {
      index,
      lengthPercent: Math.hypot(offset.across, offset.down).toFixed(2),
      angleDegrees: ((radians * 180) / Math.PI).toFixed(1),
    };
  });
}
