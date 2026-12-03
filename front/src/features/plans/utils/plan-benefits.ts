// Limites espelham api/src/modules/plans/dto/plan-constraints.ts.
export const PLAN_MAX_BENEFITS = 8;
export const PLAN_BENEFIT_MAX_LENGTH = 80;

// No formulário, um benefício por linha; linhas vazias são ignoradas.
export function parseBenefits(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

export function formatBenefits(benefits: readonly string[]): string {
  return benefits.join('\n');
}
