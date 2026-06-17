/** Stub AGT — módulo fiscal não incluído no scaffold mínimo. */
export interface ContribuinteAgtStub {
  nome?: string;
  regimeIva?: string;
  estadoActividade?: string;
}

export async function obterContribuintePorNIF(_nif: string): Promise<ContribuinteAgtStub> {
  throw new Error("Consulta AGT não disponível no scaffold mínimo iEscola.");
}
