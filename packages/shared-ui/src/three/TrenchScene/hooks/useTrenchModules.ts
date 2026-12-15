import { useEffect, useState } from 'react';
import { startModule, trench, type Detail, type TrenchModule } from '../utils/trench';

// How long one turn of building may run before it gives the thread back.
const turn = 8;

// The modules of the trench for a level of detail, or null while they are still being built. They
// are built a few milliseconds at a time, so that the page keeps answering and scrolling while the
// scene starts. A change of detail keeps the modules at hand until the new ones are done.
export const useTrenchModules = (detail: Detail): readonly TrenchModule[] | null => {
  const [built, setBuilt] = useState<readonly TrenchModule[] | null>(null);

  useEffect(() => {
    const pending = Array.from({ length: trench.variants }, (_, variant) =>
      startModule(variant, detail),
    );
    let current = 0;
    let timer = 0;

    const work = () => {
      const stop = performance.now() + turn;
      while (current < pending.length && performance.now() < stop) {
        if (pending[current]?.steps.next().done) current += 1;
      }
      if (current < pending.length) {
        timer = window.setTimeout(work, 0);
        return;
      }
      setBuilt(pending.map(({ module }) => module));
    };

    timer = window.setTimeout(work, 0);
    return () => {
      window.clearTimeout(timer);
    };
  }, [detail]);

  return built;
};
