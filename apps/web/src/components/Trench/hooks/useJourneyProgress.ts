import { progressAt, type Journey } from '@portfolio/shared-ui';
import { useEffect } from 'react';
import { sectionIds } from '@/sections';

// From here on the target is in sight.
const lockedFrom = 0.95;
// How much of the run each kind of stretch covers: reading a section moves the camera slowly, the
// open flights between sections cover three times as much in a shorter scroll.
const weight = { reading: 1, flight: 3 } as const;
// A section counts as the one being read once its top passes this share of the screen.
const readingLine = 0.55;
// The sections in the order the stages are counted; the first view comes before all of them.
const staged = [sectionIds.serviceRecord, sectionIds.arsenal, sectionIds.contact];

const topOf = (element: Element) => element.getBoundingClientRect().top + window.scrollY;

// Where each stretch of the trench starts and how much of the run it covers. A flight starts when
// its interlude comes up from the bottom of the screen and ends when it has left through the top.
const stretches = () => {
  const screen = window.innerHeight;
  const end = Math.max(0, document.documentElement.scrollHeight - screen);
  const anchors = [0];
  const weights: number[] = [];

  for (const interlude of document.querySelectorAll('[data-trench-interlude]')) {
    const height = interlude.getBoundingClientRect().height;
    if (height === 0) continue;
    const top = topOf(interlude);
    anchors.push(Math.min(end, Math.max(0, top - screen)), Math.min(end, top + height));
    weights.push(weight.reading, weight.flight);
  }
  if (end > (anchors.at(-1) ?? 0)) {
    anchors.push(end);
    weights.push(weight.reading);
  }

  return { anchors, weights };
};

// A stage starts with the flight that leads to its section, when there is one on screen, so the
// sight and the name of the flight always agree.
const startOf = (section: Element) => {
  const before = section.previousElementSibling;
  if (before?.hasAttribute('data-trench-interlude') && before.getBoundingClientRect().height > 0) {
    return topOf(before);
  }
  return topOf(section);
};

const stageAt = () => {
  const line = window.scrollY + window.innerHeight * readingLine;
  return staged.reduce((stage, id, index) => {
    const element = document.getElementById(id);
    return element && startOf(element) <= line ? index + 1 : stage;
  }, 0);
};

// Where the end of the trench has to sit: in the middle of what is left above the contact plate
// once the page is scrolled to the end.
const horizon = () => {
  const contact = document.getElementById(sectionIds.contact);
  if (!contact) return undefined;
  const end = document.documentElement.scrollHeight - window.innerHeight;
  return (topOf(contact) - end) / (2 * window.innerHeight);
};

// Turns the scroll position into progress. It listens passively and never takes over the wheel,
// the keyboard or the anchors: the page scrolls as it always did.
export const useJourneyProgress = (journey: Journey) => {
  useEffect(() => {
    // The first measure comes with the first notice of the resize observer, once the page has been laid
    // out: asking for it here would make the browser do that while the page is still being hydrated.
    let run: ReturnType<typeof stretches> = { anchors: [0], weights: [] };
    let frame = 0;

    const update = () => {
      frame = 0;
      const progress = progressAt(window.scrollY, run.anchors, run.weights);
      journey.setProgress(progress);
      journey.setLocked(progress >= lockedFrom);
      journey.setStage(stageAt());
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      run = stretches();
      const next = horizon();
      if (next !== undefined) journey.setHorizon(next);
      schedule();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
    };
  }, [journey]);
};
