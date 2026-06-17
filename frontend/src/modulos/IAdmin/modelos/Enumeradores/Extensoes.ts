export const Extensoes = {
  PDF: 1,
  XLS: 2,
  XLSX: 3,
  DOC: 4,
  DOCX: 5,
  CSV: 6,
  TXT: 7,
  XML: 8,
} as const;

export type Extensoes = (typeof Extensoes)[keyof typeof Extensoes];
