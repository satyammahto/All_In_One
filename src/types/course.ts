export type TrackId =
  | 'algorithms'
  | 'system-design'
  | 'networking'
  | 'sql'
  | 'cryptography'
  | 'electronics';

export type AppMode = 'learn' | 'practice' | 'cheatsheets' | 'progress';

export interface LessonStep {
  id: string;
  shortLabel: string;
  categoryLabel: string;
  heading: string;
  paragraphs: string[];
  calloutTitle: string;
  calloutText: string;
  highlightLines?: number[];
}

export interface Lesson {
  id: string;
  trackId: TrackId;
  chapterIndex: number;
  chapterTitle: string;
  lessonNumberInChapter: number;
  chapterLessonCount: number;
  title: string;
  subtitle: string;
  durationMin: number;
  difficulty: 'Beginner' | 'Intermediate';
  visualId:
    | 'algo-big-o'
    | 'algo-binary-search'
    | 'algo-sorting'
    | 'algo-hash-table'
    | 'algo-stack-queue'
    | 'algo-bfs-dfs'
    | 'sys-request-flow'
    | 'sys-load-cache'
    | 'sys-sharding'
    | 'sys-cdn'
    | 'sys-message-queue'
    | 'sys-rate-limiter'
    | 'net-http'
    | 'net-tcp'
    | 'net-dns'
    | 'net-tls'
    | 'net-websocket'
    | 'net-routing'
    | 'sql-app-db'
    | 'sql-filter-sort'
    | 'sql-joins'
    | 'sql-group-by'
    | 'sql-indexes'
    | 'sql-transactions'
    | 'crypto-wire'
    | 'crypto-dh'
    | 'crypto-hash'
    | 'crypto-symmetric'
    | 'crypto-signatures'
    | 'crypto-salting'
    | 'elec-open-closed'
    | 'elec-ohms-law'
    | 'elec-series-parallel'
    | 'elec-voltage-divider'
    | 'elec-capacitor'
    | 'elec-logic-gates';
  steps: LessonStep[];
  youWillLearn: string[];
  codeSnippet?: {
    title: string;
    language: string;
    lines: string[];
  };
  protocolMeta?: {
    name: string;
    fullName: string;
    layer: string;
    port: string;
    transport: string;
    format: string;
    spec: string;
  };
}

export interface TrackDefinition {
  id: TrackId;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  accentSoftClass: string;
  accentTextClass: string;
  accentBgClass: string;
  accentBorderClass: string;
  gridVariant: 'iso' | 'ortho' | 'blueprint';
  sourceInspiration: string;
}

export interface QuizQuestion {
  id: string;
  trackId: TrackId;
  prompt: string;
  codeContext?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CheatsheetSection {
  id: string;
  trackId: TrackId;
  title: string;
  subtitle: string;
  columns: string[];
  rows: string[][];
}

export interface UserProgress {
  completedLessons: string[];
  quizAnswers: Record<string, number>;
  lastLessonId: string;
  lastStepIndex: number;
}
