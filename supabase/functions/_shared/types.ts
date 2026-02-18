export interface ParsedMacros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface DailyLogRow {
  id: string;
  user_id: string;
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  limit_calories: number;
  limit_protein: number;
  limit_carbs: number;
  limit_fat: number;
}
