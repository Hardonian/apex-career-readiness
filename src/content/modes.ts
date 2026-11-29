import type { Mode } from './types';

export const MODES: Mode[] = [
  { id: 'executive', label: 'Executive', code: '01', purpose: 'The decision, the evidence and the gates in one guided read.' },
  { id: 'demo', label: 'Live demo', code: '02', purpose: 'Presenter-led route through the six verified stations.' },
  { id: 'explore', label: 'Explore', code: '03', purpose: 'Free navigation of the campus with contextual evidence.' },
  { id: 'technical', label: 'Technical', code: '04', purpose: 'Integration boundaries, evidence states and gate criteria.' },
  { id: 'learner', label: 'Learner', code: '05', purpose: 'Omar and Mariam preparation, coaching and outcome journeys.' },
  { id: 'future', label: 'Future horizon', code: '06', purpose: 'Explicitly labelled adjacent possibilities, not shipped capability.' },
];
