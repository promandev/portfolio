import { useEffect, useState } from 'react';

// Counts up from 0 to `count`, one step per turn of the thread, once `begin` is true. A scene that
// mounts all its parts together holds the page for as long as they take together; mounting them
// one stage at a time lets the page answer between one and the next.
export const useStages = (begin: boolean, count: number) => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!begin || stage >= count) return;
    const timer = window.setTimeout(() => {
      setStage(stage + 1);
    }, 0);
    return () => {
      window.clearTimeout(timer);
    };
  }, [begin, stage, count]);

  return stage;
};
