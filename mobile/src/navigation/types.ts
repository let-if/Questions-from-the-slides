
// export type AuthStackParamList = {
//   Login: undefined;
//   Register: undefined;
// };

// export type MainTabsParamList = {
//   Home: undefined;
//   Library: undefined;
//   Progress: undefined;
//   Settings: undefined;
// };

// export type HomeStackParamList = {
//   HomeMain: undefined;
//   Schedule: { date?: string; highlightId?: string } | undefined;
//   ScheduleEdit: { date?: string; itemId?: string } | undefined;
// };

// export type DocumentStackParamList = {
//   LibraryList: undefined;
//   Upload: undefined;
//   DocumentDetail: { documentId: string };
//   Quiz: { quizId: string; documentId: string };
//   QuizResult: { attemptId: string; documentId: string };
//   ReviewAnswers: { attemptId: string };
//   Flashcards: { documentId: string };
// };
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabsParamList = {
  Home: undefined;
  Library: undefined;
  Progress: undefined;
  Settings: undefined;
};

export type HomeStackParamList = {
  HomeMain: undefined;
  Schedule: { date?: string; highlightId?: string } | undefined;
  ScheduleEdit: { date?: string; itemId?: string } | undefined;
  Tasks: { highlightId?: string } | undefined;
  TaskEdit: { taskId?: string; date?: string } | undefined;
  Gpa: undefined;
  GpaSemester: { semesterId?: string } | undefined;
  GpaPlanner: undefined;
};

export type DocumentStackParamList = {
  LibraryList: undefined;
  Upload: undefined;
  DocumentDetail: { documentId: string };
  Quiz: { quizId: string; documentId: string };
  QuizResult: { attemptId: string; documentId: string };
  ReviewAnswers: { attemptId: string };
  Flashcards: { documentId: string };
};