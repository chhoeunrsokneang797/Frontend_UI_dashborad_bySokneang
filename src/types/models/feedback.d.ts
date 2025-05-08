import type { Feedback } from "./feedback";

export type Feedback = {
  id: number;
  userId: number;
  suggestion: string;
  image?: string;
};
