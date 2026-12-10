// ============================================
// Curriculum — all departments
// ============================================

import { CSE } from './cse.js';
import { ECE } from './ece.js';
import { ME } from './me.js';
import { CE } from './ce.js';
import { IT } from './it.js';
import type { CourseCurriculum } from './types.js';

export type { CourseCurriculum } from './types.js';

export const CURRICULUM: CourseCurriculum[] = [...CSE, ...ECE, ...ME, ...CE, ...IT];
