/** Tabela `EmpresaDemo` (DbCreateDatabase1.sql). */
export interface EmpresaDemo {
  EmpresaDemoID: number;
  EmpresaID?: number | null;
  Descricao: string;
  Email: string;
  Empresa: string;
  Quantidade: string;
  DataReuniao: Date | string;
  Hora: string;
  Criado_Em?: Date | string;
}

export type EmpresaDemoCriarPayload = Omit<EmpresaDemo, "EmpresaDemoID" | "Criado_Em">;
