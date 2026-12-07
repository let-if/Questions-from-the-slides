export type ScaleKey = "et" | "us";

type Scale = { max: number; letters: string[]; points: Record<string, number> };

export const SCALES: Record<ScaleKey, Scale> = {
  // Ethiopian higher-education scale (check it against your university's grade table)
  et: {
    max: 4,
    letters: ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "F"],
    points: { "A+": 4, A: 4, "A-": 3.75, "B+": 3.5, B: 3, "B-": 2.75, "C+": 2.5, C: 2, "C-": 1.75, D: 1, F: 0 },
  },
  us: {
    max: 4,
    letters: ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "F"],
    points: { "A+": 4, A: 4, "A-": 3.7, "B+": 3.3, B: 3, "B-": 2.7, "C+": 2.3, C: 2, "C-": 1.7, "D+": 1.3, D: 1, F: 0 },
  },
};

export function gradePoints(grade: string | null, scale: ScaleKey): number | null {
  if (!grade) return null;
  return SCALES[scale].points[grade] ?? SCALES.us.points[grade] ?? null;
}

type CourseLike = { credits: number; grade: string | null };

export function semesterStats(courses: CourseLike[], scale: ScaleKey) {
  let credits = 0;
  let points = 0;
  let pending = 0;
  for (const c of courses) {
    const p = gradePoints(c.grade, scale);
    if (p === null) {
      pending += c.credits; // not graded yet: left out of the GPA
      continue;
    }
    credits += c.credits;
    points += c.credits * p;
  }
  return { credits, points, pending, gpa: credits > 0 ? points / credits : null };
}

export function cumulativeStats(semesters: { courses: CourseLike[] }[], scale: ScaleKey) {
  const { credits, points, gpa } = semesterStats(semesters.flatMap((s) => s.courses), scale);
  return { credits, points, cgpa: gpa };
}

// CGPA after each semester, in order
export function cgpaSeries(semesters: { courses: CourseLike[] }[], scale: ScaleKey): (number | null)[] {
  let credits = 0;
  let points = 0;
  return semesters.map((s) => {
    const st = semesterStats(s.courses, scale);
    credits += st.credits;
    points += st.points;
    return credits > 0 ? points / credits : null;
  });
}

export const fmt = (n: number | null, digits = 2) => (n === null ? "–" : n.toFixed(digits));

type Base = { credits: number; points: number };

// the GPA you must score in `newCredits` more credits to end on `target`
export const requiredGpa = (base: Base, target: number, newCredits: number) =>
  (target * (base.credits + newCredits) - base.points) / newCredits;

// distinct letters, best first (A+ and A are the same value, so A+ is left out)
export const planLetters = (scale: ScaleKey) =>
  SCALES[scale].letters
    .filter((l) => l !== "A+")
    .sort((a, b) => SCALES[scale].points[b] - SCALES[scale].points[a]);

// the lowest grade that is still enough
export function minLetterFor(required: number, scale: ScaleKey): string | null {
  const s = SCALES[scale];
  const ascending = [...planLetters(scale)].reverse();
  return ascending.find((l) => s.points[l] + 1e-9 >= required) ?? null;
}

export function outcomeCgpa(base: Base, letter: string, newCredits: number, scale: ScaleKey) {
  const p = SCALES[scale].points[letter];
  return (base.points + p * newCredits) / (base.credits + newCredits);
}

// how many semesters of top grades are needed to reach the target (null = never)
export function semestersNeeded(base: Base, target: number, newCredits: number, max: number): number | null {
  if (target >= max) return null;
  const k = Math.ceil((target * base.credits - base.points) / (newCredits * (max - target)));
  return k <= 0 ? 0 : k;
}