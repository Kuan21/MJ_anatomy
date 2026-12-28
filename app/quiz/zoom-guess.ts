/** 「拉近猜」: a question opens with the camera very close on one part of the structure; the learner may guess at any time, and each time they ask for 「再拉遠」 the camera steps back (the whole structure, then its surroundings). The earlier the right answer, the more points.
 * A wrong guess steps the camera back too, so the learner always gets another look. This file holds the rules; the camera distance of each stage is `scale` (the factor of the distance that frames the structure: below 1 is closer, above 1 is wider). */
export interface ZoomStage {scale: number; points: number; zh: string}
/** Conservative first values; they are only tested for being ordered (closer first), the look of each stage is checked on the real 3D scene. */
export const ZOOM_STAGES: readonly ZoomStage[] = [
  {scale: .3, points: 4, zh: '特寫'},
  {scale: .6, points: 3, zh: '近景'},
  {scale: 1, points: 2, zh: '整個構造'},
  {scale: 2.2, points: 1, zh: '連同周圍'},
];
export const ZOOM_QUESTIONS = 10;
export const MAX_ZOOM_POINTS = ZOOM_STAGES[0].points * ZOOM_QUESTIONS;
/** The state of a question: which stage the camera is at, and whether it is over (right at some stage, or wrong at the last). */
export interface ZoomRound {stage: number; points: number; done: boolean; guesses: number}
export const startRound = (): ZoomRound => ({stage: 0, points: 0, done: false, guesses: 0});
/** A guess at the current stage: right gives the points of the stage and ends the question; wrong steps the camera back, and at the last stage ends it with 0. */
export function guess(round: ZoomRound, right: boolean): ZoomRound {
  if (round.done) return round;
  if (right) return {stage: round.stage, points: ZOOM_STAGES[round.stage].points, done: true, guesses: round.guesses + 1};
  const last = round.stage >= ZOOM_STAGES.length - 1;
  return {stage: last ? round.stage : round.stage + 1, points: 0, done: last, guesses: round.guesses + 1};
}
/** 「再拉遠」 without guessing: one stage back, never past the last. */
export const zoomOut = (round: ZoomRound): ZoomRound => round.done || round.stage >= ZOOM_STAGES.length - 1 ? round : {...round, stage: round.stage + 1};
export const canZoomOut = (round: ZoomRound) => !round.done && round.stage < ZOOM_STAGES.length - 1;
/** Give up on this question: it ends with 0 points. */
export const giveUp = (round: ZoomRound): ZoomRound => round.done ? round : {...round, points: 0, done: true};
/** The camera distance factor of a stage (clamped to the stages that exist). */
export const scaleOf = (stage: number) => ZOOM_STAGES[Math.max(0, Math.min(stage, ZOOM_STAGES.length - 1))].scale;
