import React from "react";
import type { Empresa } from "@IAdmin/modelos/Empresa";
import { ContentAddEmpresa } from "@IAdmin/componentes";

export type EmpresaClientesCriarPayload = Omit<
  Empresa,
  "EmpresaID" | "EmpresaEnderecos"
>;

export interface EmpresaClientesPageAddProps {
  initialValues?: Empresa | null;
  isEdit: boolean;
  onCancel: () => void;
  onFinish: (values: Empresa) => void | Promise<void>;
}

/** Formulário de empresa (DbModels2) — reutiliza `ContentAddEmpresa`. */
export const EmpresaClientesPageAdd: React.FC<EmpresaClientesPageAddProps> = ({
  initialValues,
  isEdit,
  onCancel,
  onFinish,
}) => (
  <ContentAddEmpresa
    key={
      initialValues?.EmpresaID != null
        ? `empresa-${initialValues.EmpresaID}`
        : isEdit
          ? "empresa-edit"
          : "empresa-create"
    }
    empresa={initialValues ?? undefined}
    isEdit={isEdit}
    onCancel={onCancel}
    onFinish={onFinish}
  />
);
