import { useEffect, useRef, type TouchEvent } from 'react';

const MIN_DISTANCE = 60;
const MAX_DURATION = 500;
const EDGE = 24; // 화면 가장자리에서 시작하면 브라우저의 뒤로·앞으로 가기로 본다

interface Point { x: number; y: number; time: number }

/** 왼쪽으로 밀면 다음(1), 오른쪽으로 밀면 이전(-1), 스크롤이나 누르기면 0 */
export function getSwipeStep(start: Point, end: Point, screenWidth: number) {
  const x = end.x - start.x;
  const y = end.y - start.y;
  if (start.x < EDGE || start.x > screenWidth - EDGE) return 0;
  if (end.time - start.time > MAX_DURATION) return 0;
  if (Math.abs(x) < MIN_DISTANCE || Math.abs(x) < Math.abs(y) * 2) return 0;
  return x < 0 ? 1 : -1;
}

const isZoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;

const toPoint = ({ changedTouches, timeStamp }: TouchEvent): Point => {
  const { clientX, clientY } = changedTouches[0];
  return { x: clientX, y: clientY, time: timeStamp };
};

/** 좌우로 밀면 items 에서 current 의 옆 항목을 고른다. 양 끝에서는 반대쪽으로 넘어가지 않는다 */
export function useSwipe<T>(items: readonly T[], current: T | undefined, onSelect: (item: T) => void) {
  const startRef = useRef<Point>(null);

  // 확대한 동안에는 한 손가락으로 화면을 옆으로 움직일 수 있게 한다 (gnb.css)
  useEffect(() => {
    const viewport = window.visualViewport;
    const update = () => document.documentElement.classList.toggle('zoomed', isZoomed());
    update();
    viewport?.addEventListener('resize', update);
    return () => viewport?.removeEventListener('resize', update);
  }, []);

  return {
    onTouchStart: (event: TouchEvent) => {
      // 두 손가락이거나 확대한 화면이면 확대·이동하는 동작이다
      const isZooming = event.touches.length > 1 || isZoomed();
      startRef.current = isZooming ? null : toPoint(event);
    },
    onTouchEnd: (event: TouchEvent) => {
      const start = startRef.current;
      startRef.current = null;
      const index = items.findIndex((item) => item === current);
      if (!start || index < 0) return;
      const step = getSwipeStep(start, toPoint(event), document.documentElement.clientWidth);
      const next = items[index + step];
      if (step && next !== undefined) onSelect(next);
    },
    onTouchCancel: () => { startRef.current = null; },
  };
}
