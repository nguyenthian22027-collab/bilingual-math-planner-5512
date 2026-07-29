export interface VocabularyItem {
  englishTerm: string;
  vietnameseMeaning: string;
  pronunciation: string;
  exampleSentence: string;
  suggestedTeacherExplanation: string;
}

export interface TeachingProcedureActivity {
  title: string;
  objective: string;
  content: string;
  product: string;
  steps: string[];
  teacherNotes?: string;
}

export interface LessonPlan {
  lessonTitle: string;
  grade: string;
  subject: string;
  duration: string;
  englishLevel: "Basic" | "Intermediate" | "Advanced";
  topic: string;
  keyConcepts: string[];
  coreMathExercises: string[];
  vocabularies: VocabularyItem[];
  mathObjectives: string[];
  englishObjectives: string[];
  teachingAids: string[];
  procedures: {
    warmUp: TeachingProcedureActivity;
    vocabularyIntroduction: TeachingProcedureActivity;
    knowledgeFormation: TeachingProcedureActivity;
    guidedPractice: TeachingProcedureActivity;
    independentPractice: TeachingProcedureActivity;
    application: TeachingProcedureActivity;
    reflection: TeachingProcedureActivity;
  };
  assessment: string[];
  homework: string[];
}

export interface TextBookAnalysis {
  lessonTitle: string;
  topic: string;
  keyConcepts: string[];
  newConcepts: string[];
  coreMathExercises: string[];
  vocabularyItems: VocabularyItem[];
}
