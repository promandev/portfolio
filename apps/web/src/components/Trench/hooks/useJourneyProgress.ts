import { progressAt, type Journey } from '@portfolio/shared-ui';
import { useEffect } from 'react';
import { sectionIds } from '@/sections';

// From here on the last stretch counts as having the target in sight.
const lockedFrom = 0.92;
// A stretch starts when its section is half a screen away, so the trench moves as it arrives.
const lead = 0.5;

const topOf = (id: string) => {
  const element = document.getElementById(id);
  return element ? element.getBoundingClientRect().top + window.scrollY : undefined;
};

// Where each stretch of the trench starts: the first view, the service record, the arsenal and
// the end of the page, where the contact plate sits below the target.
const anchors = () => {
  const ahead = window.innerHeight * lead;
  const starts = [sectionIds.serviceRecord, sectionIds.arsenal].flatMap((id) => {
    const top = topOf(id);
    return top === undefined ? [] : [top - ahead];
  });
  const end = document.documentElement.scrollHeight - window.innerHeight;

  return [0, ...starts, end];
};

// Where the end of the trench has to sit: in the middle of what is left above the contact plate
// once the page is scrolled to the end.
const horizon = () => {
  const top = topOf(sectionIds.contact);
  if (top === undefined) return undefined;
  const end = document.documentElement.scrollHeight - window.innerHeight;
  return (top - end) / (2 * window.innerHeight);
};

// Turns the scroll position into progress. It listens passively and never takes over the wheel,
// the keyboard or the anchors: the page scrolls as it always did.
export const useJourneyProgress = (journey: Journey) => {
  useEffect(() => {
    let stretches = anchors();
    let frame = 0;

    const update = () => {
      frame = 0;
      const progress = progressAt(window.scrollY, stretches);
      journey.setProgress(progress);
      journey.setLocked(progress >= lockedFrom);
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      stretches = anchors();
      const next = horizon();
      if (next !== undefined) journey.setHorizon(next);
      schedule();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
    };
  }, [journey]);
};
