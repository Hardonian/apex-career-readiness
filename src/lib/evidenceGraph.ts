import { evidenceById } from '../content/evidence';
import { GATES } from '../content/gates';
import { ILLUSTRATIVE_ASSESSMENT, JOURNEYS } from '../content/learners';
import { STRATEGIC_QUESTIONS } from '../content/strategy';
import type { EvidenceRef, Gate, Zone } from '../content/types';
import { ZONES } from '../content/zones';

export interface EvidenceStageRef {
  journeyId: string;
  journeyName: string;
  stageStep: number;
  stageTitle: string;
}

export interface EvidenceQuestionRef {
  id: string;
  question: string;
}

export interface EvidenceUsage {
  evidence: EvidenceRef | undefined;
  zones: Zone[];
  gates: Gate[];
  journeyStages: EvidenceStageRef[];
  questions: EvidenceQuestionRef[];
  illustrativeScorecard: boolean;
}

export function getEvidenceUsage(evidenceId: string): EvidenceUsage {
  const evidence = evidenceById(evidenceId);
  const zones = ZONES.filter((z) => z.evidenceIds.includes(evidenceId));
  const gates = GATES.filter((g) => g.evidenceRef === evidenceId);
  const journeyStages: EvidenceStageRef[] = [];

  for (const j of JOURNEYS) {
    for (const s of j.stages) {
      if (s.evidenceIds.includes(evidenceId)) {
        journeyStages.push({
          journeyId: j.id,
          journeyName: j.name,
          stageStep: s.step,
          stageTitle: s.title,
        });
      }
    }
  }

  const questions = STRATEGIC_QUESTIONS
    .filter((q) => q.evidenceIds.includes(evidenceId))
    .map((q) => ({ id: q.id, question: q.question }));

  const illustrativeScorecard = (ILLUSTRATIVE_ASSESSMENT.evidenceIds as readonly string[]).includes(evidenceId);

  return { evidence, zones, gates, journeyStages, questions, illustrativeScorecard };
}
