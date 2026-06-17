export const Tarefas = {
  BackupsAutomaticos: 1,
} as const;

export type Tarefas = (typeof Tarefas)[keyof typeof Tarefas];
