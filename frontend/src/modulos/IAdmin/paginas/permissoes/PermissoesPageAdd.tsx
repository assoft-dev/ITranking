import { useEffect } from "react";
import {
  Button,
  Col,
  Form,
  Input,
  Row,
  Space,
  Switch,
  theme,
  Typography,
} from "antd";

import type { Permissoes } from "@IAdmin/modelos/Permissoes";

/** Chaves booleanas alinhadas a `backend/.../PermissoesControllers.ts` → `BOOLEAN_KEYS`. */
export const PERMISSOES_BOOL_KEYS = [
  "Categorias",
  "Produtos",
  "Usuarios",
  "Backup",
  "Empresa",
  "EmpresaNovo",
  "EmpresaGuardar",
  "EmpresaConsultas",
  "EmpresaApagar",
  "Clientes",
  "ClientesNovo",
  "ClientesGuardar",
  "ClientesConsultas",
  "ClientesApagar",
  "ClientesReport",
  "Fornecedores",
  "FornecedoresNovo",
  "FornecedoresGuardar",
  "FornecedoresConsultas",
  "FornecedoresApagar",
  "UsuariosNovo",
  "UsuariosGuardar",
  "UsuariosConsultas",
  "UsuariosApagar",
  "UsuariosReport",
  "UsuariosLogs",
  "Grupo",
  "GruposNovo",
  "GruposGuardar",
  "GruposConsultas",
  "GruposApagar",
  "Permissoess",
  "CategoriasNovo",
  "CategoriasGuardar",
  "CategoriasConsultas",
  "CategoriasApagar",
  "ProdutosArmazem",
  "ProdutosArmazemNovo",
  "ProdutosArmazemGuardar",
  "ProdutosArmazemConsultas",
  "ProdutosArmazemApagar",
  "ProdutosNovo",
  "ProdutosGuardar",
  "ProdutosConsultas",
  "ProdutosApagar",
  "ProdutosReport",
  "ProdutosEstornos",
  "ProdutosInsencoes",
  "ProdutosAuditoria",
  "ProdutosAuditoriaApagar",
  "ProdutosAuditoriaReport",
  "BackupManual",
  "BackupAutomatico",
  "Caixas",
  "CaixasNovo",
  "CaixasGuardar",
  "CaixasConsultas",
  "CaixasApagar",
  "CaixasHistoricos",
  "CaixasReport",
  "Dashboards",
  "DashboardProdutos",
  "DashboardClientes",
  "DashboardUsuarios",
  "DashboardVendas",
  "Tela_Operações",
  "Tela_Operações_f7",
  "Tela_Operações_clientes",
  "Tela_Operações_produtos",
  "Tela_Operações_reemprimir",
] as const;

export type PermissaoCampoBoolean = (typeof PERMISSOES_BOOL_KEYS)[number];

export type PermissaoFormValues = Omit<Permissoes, "PermissionID" | "Grupos">;

function rotuloCampo(key: string): string {
  return key.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").trim();
}

function valoresPorDefeito(): PermissaoFormValues {
  const o: Record<string, boolean | string | null> = { Description: null };
  for (const k of PERMISSOES_BOOL_KEYS) {
    o[k] = false;
  }
  return o as PermissaoFormValues;
}

export interface PermissoesPageAddProps {
  initialValues?: Permissoes | null;
  isEdit: boolean;
  onCancel: () => void;
  onFinish: (values: PermissaoFormValues) => void | Promise<void>;
}

export const PermissoesPageAdd: React.FC<PermissoesPageAddProps> = ({
  initialValues,
  isEdit,
  onCancel,
  onFinish,
}) => {
  const { token } = theme.useToken();
  const [form] = Form.useForm<PermissaoFormValues>();

  useEffect(() => {
    if (initialValues) {
      const { Grupos: _g, PermissionID: _id, ...rest } = initialValues;
      const merged = valoresPorDefeito();
      merged.Description = rest.Description ?? null;
      for (const k of PERMISSOES_BOOL_KEYS) {
        merged[k] = Boolean(rest[k]);
      }
      form.setFieldsValue(merged);
    } else {
      form.resetFields();
      form.setFieldsValue(valoresPorDefeito());
    }
  }, [form, initialValues]);

  return (
    <Form<PermissaoFormValues>
      form={form}
      layout="vertical"
      requiredMark={false}
      onFinish={onFinish}
    >
      <Form.Item name="Description" label="Descrição do perfil">
        <Input placeholder="Ex.: Administrador, Vendedor..." allowClear />
      </Form.Item>

      <Typography.Text
        type="secondary"
        style={{ display: "block", marginBottom: 8 }}
      >
        Permissões (activar / desactivar)
      </Typography.Text>

      <div
        style={{
          maxHeight: "min(60vh, 520px)",
          overflowY: "auto",
          paddingRight: 8,
          borderTop: `1px solid ${token.colorBorderSecondary}`,
          paddingTop: 12,
        }}
      >
        <Row gutter={[12, 4]}>
          {PERMISSOES_BOOL_KEYS.map((key: PermissaoCampoBoolean) => (
            <Col xs={24} sm={12} lg={8} key={key}>
              <Form.Item
                name={key}
                valuePropName="checked"
                label={rotuloCampo(key)}
                style={{ marginBottom: 6 }}
              >
                <Switch size="small" />
              </Form.Item>
            </Col>
          ))}
        </Row>
      </div>

      <Space
        style={{
          width: "100%",
          justifyContent: "flex-end",
          marginTop: 16,
          paddingTop: 16,
          borderTop: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <Button onClick={onCancel}>Cancelar</Button>
        <Button type="primary" htmlType="submit">
          {isEdit ? "Actualizar" : "Guardar"}
        </Button>
      </Space>
    </Form>
  );
};
