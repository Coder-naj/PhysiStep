/**
 * SSC / HSC (Bangladesh national curriculum) grouping for the built-in example problems.
 * Only maps problems the existing engine already solves; it does not add new physics.
 * Level tags are study guidance (which class usually meets the idea), not an official syllabus claim.
 */
export type ChapterId = 'motion' | 'force' | 'energy';

export interface Chapter {
  id: ChapterId;
  bn: string;
  en: string;
}

export const CHAPTERS: Chapter[] = [
  { id: 'motion', bn: 'গতি / গতিবিদ্যা', en: 'Motion / Kinematics' },
  { id: 'force', bn: 'বল / নিউটনিয়ান বলবিদ্যা', en: 'Force / Newtonian Mechanics' },
  { id: 'energy', bn: 'কাজ, ক্ষমতা ও শক্তি', en: 'Work, Power & Energy' },
];

export const PRESET_CURRICULUM: Record<string, { chapter: ChapterId; level: 'SSC' | 'HSC' }> = {
  kinematics_car_brake: { chapter: 'motion', level: 'SSC' },
  kinematics_cliff_throw: { chapter: 'motion', level: 'SSC' },
  projectile_cannon_angle: { chapter: 'motion', level: 'HSC' },
  force_crate_friction_angle: { chapter: 'force', level: 'HSC' },
  force_inclined_ramp: { chapter: 'force', level: 'HSC' },
  work_elevator_motor: { chapter: 'energy', level: 'SSC' },
  energy_rollercoaster_loop: { chapter: 'energy', level: 'HSC' },
  energy_spring_cannon: { chapter: 'energy', level: 'HSC' },
};
