import { useEffect, useState } from "react";
import { Button, Col, Form, Input, Row, Select, Space, theme } from "antd";

import type { Grupos } from "@IAdmin/modelos/Grupos";
import type { Permissoes } from "@IAdmin/modelos/Permissoes";
import * as permissoesService from "@IAdmin/servicos/permissoesService";

/** Campos enviados à API (sem relações aninhadas). */
export type GrupoFormValues = Pick<
  Grupos,
  "Descricao" | "Comentario" | "Detalhes" | "PermissionID"
>;

export interface GruposPageAddProps {
  initialValues?: Grupos | null;
  isEdit: boolean;
  onCancel: () => void;
  onFinish: (values: GrupoFormValues) => void | Promise<void>;
}

export const GruposPageAdd: React.FC<GruposPageAddProps> = ({
  initialValues,
  isEdit,
  onCancel,
  onFinish,
}) => {
  const { token } = theme.useToken();
  const [form] = Form.useForm<GrupoFormValues>();
  const [permissoes, setPermissoes] = useState<Permissoes[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await permissoesService.listarPermissoes();
        if (!cancelled) setPermissoes(res?.data ?? []);
      } catch {
        if (!cancelled) setPermissoes([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (initialValues) {
      const { Permissoes: _p, Usuarios: _u, ...rest } = initialValues;
      form.setFieldsValue({
        Descricao: rest.Descricao ?? null,
        Comentario: rest.Comentario ?? null,
        Detalhes: rest.Detalhes ?? null,
        PermissionID: rest.PermissionID,
      });
    } else {
      form.resetFields();
    }
  }, [form, initialValues]);

  useEffect(() => {
    if (initialValues || permissoes.length === 0) return;
    const current = form.getFieldValue("PermissionID");
    if (current != null) return;
    const first = permissoes.find((p) => p.PermissionID != null);
    if (first?.PermissionID != null) {
      form.setFieldsValue({ PermissionID: first.PermissionID });
    }
  }, [form, initialValues, permissoes]);

  const permissoesOptions = permissoes
    .filter((p): p is Permissoes & { PermissionID: number } => p.PermissionID != null)
    .map((p) => ({
      value: p.PermissionID,
      label:
        p.Description?.trim() ||
        `Permissão #${p.PermissionID}`,
    }));

  return (
    <Form<GrupoFormValues>
      form={form}
      layout="vertical"
      requiredMark={!isEdit}
      onFinish={onFinish}
      style={{ marginTop: 8 }}
    >
      <Row gutter={[16, 0]}>
        <Col span={24}>
          <Form.Item name="Descricao" label="Descrição">
            <Input placeholder="Descrição do grupo" allowClear />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item name="Comentario" label="Comentário">
            <Input.TextArea rows={2} placeholder="Comentário" allowClear />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item name="Detalhes" label="Detalhes">
            <Input.TextArea rows={3} placeholder="Detalhes" allowClear />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item
            name="PermissionID"
            label="Permissão"
            rules={[
              { required: true, message: "Seleccione o perfil de permissões" },
            ]}
          >
            <Select
              placeholder="Perfil de permissões"
              options={permissoesOptions}
              showSearch
              optionFilterProp="label"
              loading={permissoes.length === 0}
            />
          </Form.Item>
        </Col>
      </Row>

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
