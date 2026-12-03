export type DialogKind = "join" | "create" | "upload" | "deadline" | null;

export type DemoClass = { name: string; code: string; term: string; members: number; joinCode: string };

export const INITIAL_CLASSES: DemoClass[] = [
  { name: "Data Structures 201", code: "CS 201", term: "Fall 2026", members: 34, joinCode: "2010" },
  { name: "Database Management", code: "CS 204", term: "Fall 2026", members: 31, joinCode: "2026" },
  { name: "Computer Networks", code: "CS 306", term: "Fall 2026", members: 28, joinCode: "4321" },
];

export const JOINABLE_CLASSES: DemoClass[] = [
  { name: "Operating Systems 301", code: "CS 301", term: "Fall 2026", members: 27, joinCode: "7890" },
];

export function classByJoinCode(code: string, classes: DemoClass[]): DemoClass | undefined {
  return classes.find((item) => item.joinCode === code.trim());
}
