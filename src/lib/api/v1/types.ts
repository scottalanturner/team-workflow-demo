// Response shapes for API v1. They mirror api/openapi.yaml and are what
// clients code against. They are deliberately not the database row types:
// the schema can change without breaking clients.

export type PackSummary = {
  id: string;
  title: string;
  description: string;
  questionCount: number;
};

export type Question = {
  id: string;
  position: number;
  prompt: string;
  choices: string[];
};

export type Pack = PackSummary & { questions: Question[] };

export type ApiError = { error: { code: string; message: string } };
