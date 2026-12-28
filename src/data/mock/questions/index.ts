import type { MockQuestion } from '../topics.ts';
import { signs } from './signs.ts';
import { signals } from './signals.ts';
import { intersections } from './intersections.ts';
import { pedestrians } from './pedestrians.ts';
import { speed } from './speed.ts';
import { lanes } from './lanes.ts';
import { stopping } from './stopping.ts';
import { special } from './special.ts';
import { duties } from './duties.ts';

/** Every drafted question, approved or not. */
export const mockQuestions: MockQuestion[] = [
  ...signs,
  ...signals,
  ...intersections,
  ...pedestrians,
  ...speed,
  ...lanes,
  ...stopping,
  ...special,
  ...duties,
];
