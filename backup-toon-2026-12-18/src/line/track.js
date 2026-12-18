// Turns the scroll position into a position along the line, measured in stops.
const clamp = v => Math.min(1, Math.max(0, v));

export function createTrack(sections) {
  let tops = [], heights = [], vh = 1;
  const measure = () => {
    vh = innerHeight;
    tops = sections.map(s => s.offsetTop);
    heights = sections.map(s => s.offsetHeight);
  };
  measure();
  return {
    measure,
    // u: 2.5 is halfway between stop 2 and 3. dwell: progress while a card is held in place.
    read() {
      const y = scrollY;
      for (let i = sections.length - 2; i >= 0; i--) {
        if (y < tops[i] - 1) continue;
        const hold = Math.max(1, heights[i] - vh);
        return { u: i + clamp((y - tops[i] - hold) / vh), dwell: clamp((y - tops[i]) / hold) };
      }
      return { u: 0, dwell: 0 };
    },
    // Used without 3D, where cards simply follow each other.
    nearest() {
      measure();
      return Math.max(0, tops.filter(t => t <= scrollY + vh / 2).length - 1);
    },
  };
}
