import React, { useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Switch,
  Space,
  theme,
  Typography,
} from "antd";

import type { LicPlanos } from "@IAdmin/modelos/LicPlanos";
import type { LicFuncionalidades } from "@IAdmin/modelos/LicFuncionalidades";
import { LicPlanoNome } from "@IAdmin/modelos/Enumeradores/LicPlanoNome";

const { Text } = Typography;
const { TextArea } = Input;

export interface PlanFormValues {
  Nome: LicPlanoNome;
  Preco_Mensal: number;
  Descricao: string;
  Activo: boolean;
  Funcionalidades: string[];
}

export interface PlanosPageAddProps {
  initialValues?: Partial<LicPlanos> | null;
  initialFeatures?: LicFuncionalidades[];
  isEdit: boolean;
  onCancel: () => void;
  onFinish: (values: Omit<LicPlanos, "PlanosID" | "Criado_Em"> & { features: string[] }) => void | Promise<void>;
}

export const PlanosPageAdd: React.FC<PlanosPageAddProps> = ({
  initialValues,
  initialFeatures = [],
  isEdit,
  onCancel,
  onFinish,
}) => {
  const { token } = theme.useToken();
  const [form] = Form.useForm<PlanFormValues>();

  useEffect(() => {
    if (isEdit && initialValues) {
      // Sort existing features by Ordem
      const sortedFeatures = [...initialFeatures]
        .sort((a, b) => a.Ordem - b.Ordem)
        .map((f) => f.Descricao);

      form.setFieldsValue({
        Nome: initialValues.Nome,
        Preco_Mensal: initialValues.Preco_Mensal,
        Descricao: initialValues.Descricao || "",
        Activo: initialValues.Activo !== false, // default to true
        Funcionalidades: sortedFeatures,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        Activo: true,
        Funcionalidades: [],
      });
    }
  }, [form, initialValues, initialFeatures, isEdit]);

  const handleSubmit = (values: PlanFormValues) => {
    const payload = {
      Nome: values.Nome,
      Preco_Mensal: values.Preco_Mensal,
      Descricao: values.Descricao,
      Activo: values.Activo,
      features: values.Funcionalidades || [],
    };
    onFinish(payload);
  };

  const planoNomeOptions = Object.entries(LicPlanoNome).map(([key, value]) => ({
    label: key.replace(/_/g, " "),
    value,
  }));

  return (
    <Form<PlanFormValues>
      form={form}
      layout="vertical"
      requiredMark={!isEdit}
      onFinish={handleSubmit}
      style={{ marginTop: 8 }}
    >
      <Row gutter={[16, 0]}>
        <Col xs={24} md={12}>
          <Form.Item
            name="Nome"
            label="Nome do Plano"
            rules={[{ required: true, message: "Seleccione o nome do plano" }]}
          >
            <Select
              options={planoNomeOptions}
              placeholder="Ex: PRO, BASICO..."
            />
          </Form.Item>
        </Col>

        <Col xs={24} md={12}>
          <Form.Item
            name="Preco_Mensal"
            label="Preço Mensal (Kz)"
            rules={[
              { required: true, message: "Indique o preço mensal" },
              { type: "number", min: 0, message: "O preço deve ser superior ou igual a 0" },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              placeholder="0.00"
              precision={2}
              min={0}
            />
          </Form.Item>
        </Col>

        <Col xs={24}>
          <Form.Item
            name="Descricao"
            label="Descrição"
            rules={[{ required: true, message: "Indique uma descrição para o plano" }]}
          >
            <TextArea
              rows={3}
              placeholder="Descreva as vantagens e público-alvo deste plano..."
              allowClear
            />
          </Form.Item>
        </Col>

        <Col xs={24} style={{ marginBottom: 20 }}>
          <Form.Item
            name="Activo"
            label="Plano Activo"
            valuePropName="checked"
          >
            <Switch checkedChildren="Sim" unCheckedChildren="Não" />
          </Form.Item>
        </Col>

        <Col xs={24}>
          <Text strong style={{ display: "block", marginBottom: 12 }}>
            Funcionalidades Incluídas
          </Text>

          <Form.List name="Funcionalidades">
            {(fields, { add, remove }) => (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {fields.map((field, index) => (
                  <Space key={field.key} style={{ display: "flex", width: "100%" }} align="baseline">
                    <Form.Item
                      {...field}
                      validateTrigger={["onChange", "onBlur"]}
                      rules={[
                        {
                          required: true,
                          whitespace: true,
                          message: "Indique a descrição ou remova este campo.",
                        },
                      ]}
                      noStyle
                    >
                      <Input
                        placeholder={`Funcionalidade #${index + 1}`}
                        style={{ width: "480px" }}
                      />
                    </Form.Item>
                    <Trash2
                      onClick={() => remove(field.name)}
                      style={{
                        cursor: "pointer",
                        color: "#b20020",
                        width: "1.2rem",
                        height: "1.2rem",
                        marginLeft: 8,
                      }}
                    />
                  </Space>
                ))}

                <Form.Item style={{ marginTop: 8 }}>
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    block
                    icon={<Plus size={16} />}
                  >
                    Adicionar Funcionalidade
                  </Button>
                </Form.Item>
              </div>
            )}
          </Form.List>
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
