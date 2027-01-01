const ESSENTIAL_ATTACKS = 6;
const DEMOTED_SCORE = 20_000;

/** 미공: 필수 공격 6회를 채우지 못함 */
export const isMissingAttack = (attacks: number) => attacks < ESSENTIAL_ATTACKS;
/** 미달: 2만점 미만 */
export const isDemotedScore = (score = 0) => score < DEMOTED_SCORE;
