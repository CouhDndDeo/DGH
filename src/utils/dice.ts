import { DieType, DIE_SIDES, DualRollResult, DamageRollResult, RollOutcome } from '../types';

export function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

export function rollDual(modifier: number, traitName: string): DualRollResult {
  const hopeRoll = rollDie(12);
  const fearRoll = rollDie(12);
  // Оба кубика суммируются + модификатор черты
  const total = hopeRoll + fearRoll + modifier;

  let outcome: RollOutcome;
  if (hopeRoll === fearRoll) {
    outcome = 'critical';
  } else if (hopeRoll > fearRoll) {
    outcome = 'hope';
  } else {
    outcome = 'fear';
  }

  return {
    hopeRoll,
    fearRoll,
    modifier,
    total,
    outcome,
    timestamp: Date.now(),
    traitName,
  };
}

export function rollDamage(die: DieType, count: number, modifier: number, label: string): DamageRollResult {
  const sides = DIE_SIDES[die];
  const rolls = Array.from({ length: count }, () => rollDie(sides));
  const total = rolls.reduce((s, r) => s + r, 0) + modifier;

  return {
    die,
    rolls,
    modifier,
    total,
    timestamp: Date.now(),
    label,
  };
}

export function getOutcomeLabel(outcome: RollOutcome): string {
  switch (outcome) {
    case 'critical': return 'Критический Успех!';
    case 'hope': return 'С Надеждой';
    case 'fear': return 'Со Страхом';
    default: return '';
  }
}

export function getOutcomeDescription(outcome: RollOutcome): string {
  switch (outcome) {
    case 'critical':
      return 'Оба кубика выпали одинаково! Действие удаётся с особым преимуществом, и вы получаете жетон Надежды.';
    case 'hope':
      return 'Кубик Надежды выше. Действие удаётся. Вы можете получить жетон Надежды.';
    case 'fear':
      return 'Кубик Страха выше. Действие удаётся, но Мастер получает жетон Страха.';
    default:
      return '';
  }
}
