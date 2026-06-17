import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { useEffect, useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import { ImagePlus, UserRound } from "lucide-react";
import {
  Avatar,
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  Row,
  Select,
  Switch,
  Space,
  theme,
  Typography,
  Upload,
  message,
  type UploadProps,
} from "antd";

import type { Usuarios } from "@IAdmin/modelos/Usuarios";
import type { Grupos } from "@IAdmin/modelos/Grupos";

import { UsuariosState } from "@IAdmin/modelos/Enumeradores/UsuariosState";
import * as gruposService from "@IAdmin/servicos/gruposService";

import { obterContribuintePorNIF } from "@core/apiagtServices";
import { resolveImagemSrc } from "@core/resolveImagemSrc";
import {
  validarNif,
  MENSAGEM_ERRO_NIF,
} from "@core/ValidateHelps";

const { Text } = Typography;

function iniciais(nome?: string | null): string {
  if (!nome?.trim()) return "?";
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export interface UsuarioFormValues {
  FirstName: string;
  LastName?: string | null;
  Email: string;
  Senha?: string;
  Data: Dayjs;
  Estado: UsuariosState;
  GruposID: number;
  NIF?: string | null;
  ImagemURL?: string | null;
  userMaster: boolean;
}

const estadoOptions = (
  Object.entries(UsuariosState) as [string, UsuariosState][]
).map(([label, value]) => ({
  label: label.replace(/_/g, " "),
  value,
}));

export interface UsuariosPageAddProps {
  initialValues?: Usuarios | null;
  isEdit: boolean;
  onCancel: () => void;
  onFinish: (values: UsuarioFormValues) => void | Promise<void>;
}

export const UsuariosPageAdd: React.FC<UsuariosPageAddProps> = ({
  initialValues,
  isEdit,
  onCancel,
  onFinish,
}) => {
  const { token } = theme.useToken();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm<UsuarioFormValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const [grupos, setGrupos] = useState<Grupos[]>([]);
  const imagemWatch = Form.useWatch("ImagemURL", form);
  const firstNameWatch = Form.useWatch("FirstName", form);

  const previewImagemSrc =
    imagemWatch &&
    (String(imagemWatch).startsWith("data:") ||
      String(imagemWatch).startsWith("http"))
      ? String(imagemWatch)
      : resolveImagemSrc(imagemWatch ?? null);

  const uploadFotoProps: UploadProps = {
    accept: "image/jpeg,image/png,image/webp,image/gif",
    showUploadList: false,
    beforeUpload: (file) => {
      if (!file.type.startsWith("image/")) {
        messageApi.error("Seleccione um ficheiro de imagem.");
        return Upload.LIST_IGNORE;
      }
      if (file.size / 1024 / 1024 > 4) {
        messageApi.error("A imagem deve ter no máximo 4 MB.");
        return Upload.LIST_IGNORE;
      }
      const reader = new FileReader();
      reader.onload = () => {
        form.setFieldValue("ImagemURL", reader.result as string);
      };
      reader.readAsDataURL(file);
      return false;
    },
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await gruposService.listarGrupos({ limit: 500, offset: 0 });
        if (!cancelled) setGrupos(res?.data ?? []);
      } catch {
        if (!cancelled) setGrupos([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (initialValues) {
      const {
        Grupos: _g,
        UsuariosLogs: _l,
        Senha: _s,
        ...rest
      } = initialValues;
      form.setFieldsValue({
        FirstName: rest.FirstName,
        LastName: rest.LastName ?? null,
        Email: rest.Email,
        Senha: undefined,
        Data: dayjs(rest.Data),
        Estado: rest.Estado,
        GruposID: rest.GruposID,
        NIF: rest.NIF ?? null,
        ImagemURL: rest.ImagemURL ?? null,
        userMaster: Boolean(rest.userMaster),
      });
    } else {
      form.resetFields();
      const first = grupos.find((g) => g.GruposID != null);
      form.setFieldsValue({
        Data: dayjs(),
        Estado: UsuariosState.ACTIVO,
        GruposID: first?.GruposID,
        userMaster: false,
      });
    }
  }, [form, initialValues, grupos]);

  useEffect(() => {
    if (initialValues || grupos.length === 0) return;
    const current = form.getFieldValue("GruposID");
    if (current != null) return;
    const first = grupos.find((g) => g.GruposID != null);
    if (first?.GruposID != null) {
      form.setFieldsValue({ GruposID: first.GruposID });
    }
  }, [form, initialValues, grupos]);

  const gruposOptions = grupos
    .filter((g): g is Grupos & { GruposID: number } => g.GruposID != null)
    .map((g) => ({
      value: g.GruposID,
      label: g.Descricao?.trim() || `Grupo #${g.GruposID}`,
    }));

  const handleBuscarNif = async () => {
    const nif = form.getFieldValue("NIF");
    const nifStr = nif != null ? String(nif).trim() : "";
    if (!nifStr || !validarNif(nifStr)) {
      messageApi.warning(MENSAGEM_ERRO_NIF);
      return;
    }
    setLoading(true);

    try {
      const data = await obterContribuintePorNIF(nifStr);

      if (!data) {
        messageApi.warning("Nenhum contribuinte encontrado para este NIF.");
        return;
      }

      form.setFieldValue("FirstName", data.nome);
      form.setFieldValue("Estado", data.estadoActividade === "Activo");

      messageApi.success("NIF consultado com sucesso.");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : null;
      messageApi.error(errorMessage || "Não foi possível consultar o NIF.");
    }
    setLoading(false);
  };

  return (
    <Form<UsuarioFormValues>
      form={form}
      layout="vertical"
      requiredMark={!isEdit}
      onFinish={onFinish}
      style={{ marginTop: 8 }}
    >
      {contextHolder}
      <Row gutter={[16, 0]}>
        <Col xs={24} md={12}>
          <Form.Item
            name="FirstName"
            label="Nome"
            rules={[{ required: true, message: "Indique o nome" }]}
          >
            <Input placeholder="Nome" allowClear />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="LastName" label="Apelido">
            <Input placeholder="Apelido" allowClear />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            name="Email"
            label="Email"
            rules={[
              { required: true, message: "Indique o email" },
              { type: "email", message: "Email inválido" },
            ]}
          >
            <Input placeholder="email@..." allowClear />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            name="Senha"
            label={isEdit ? "Nova palavra-passe (opcional)" : "Palavra-passe"}
            rules={
              isEdit
                ? []
                : [{ required: true, message: "Indique a palavra-passe" }]
            }
          >
            <Input.Password
              placeholder={isEdit ? "Deixar vazio para manter" : "••••••••"}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            name="Data"
            label="Data"
            rules={[{ required: true, message: "Indique a data" }]}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            name="Estado"
            label="Estado"
            rules={[{ required: true, message: "Seleccione o estado" }]}
          >
            <Select options={estadoOptions} placeholder="Estado" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            name="GruposID"
            label="Grupo"
            rules={[{ required: true, message: "Seleccione o grupo" }]}
          >
            <Select
              options={gruposOptions}
              placeholder="Grupo"
              showSearch
              optionFilterProp="label"
              loading={grupos.length === 0}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            name="NIF"
            label="NIF"
            rules={[
              {
                validator: (_, value) => {
                  const s =
                    value === undefined || value === null
                      ? ""
                      : String(value).trim();
                  if (!s) return Promise.resolve();
                  return validarNif(s)
                    ? Promise.resolve()
                    : Promise.reject(new Error(MENSAGEM_ERRO_NIF));
                },
              },
              {
                max: 15,
                message: "O NIF não pode ter mais de 15 caracteres",
              },
            ]}
          >
            <Input
              placeholder="NIF"
              onPressEnter={() => void handleBuscarNif()}
              suffix={loading ? <SearchOutlined spin /> : <SearchOutlined />}
              disabled={loading}
              maxLength={15}
              allowClear
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            name="userMaster"
            label="Utilizador master"
            valuePropName="checked"
            tooltip="Permite aceder à consola de administração e ao menu Administração no perfil."
          >
            <Switch checkedChildren="Sim" unCheckedChildren="Não" />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="Foto de perfil">
            <Space align="start" wrap size="middle">
              <Avatar
                size={96}
                src={previewImagemSrc}
                style={{
                  border: `1px solid ${token.colorBorder}`,
                  background: token.colorFillAlter,
                }}
                icon={
                  !previewImagemSrc &&
                  !(
                    typeof firstNameWatch === "string" && firstNameWatch.trim()
                  ) ? (
                    <UserRound size={36} />
                  ) : undefined
                }
              >
                {!previewImagemSrc &&
                typeof firstNameWatch === "string" &&
                firstNameWatch.trim()
                  ? iniciais(firstNameWatch)
                  : null}
              </Avatar>
              <Space orientation="vertical" size={8}>
                <Space wrap>
                  <Upload {...uploadFotoProps}>
                    <Button type="default" icon={<ImagePlus size={16} />}>
                      Carregar imagem
                    </Button>
                  </Upload>
                  <Button
                    type="link"
                    onClick={() => form.setFieldValue("ImagemURL", null)}
                  >
                    Remover imagem
                  </Button>
                </Space>
                {imagemWatch &&
                  String(imagemWatch).startsWith("data:image/") && (
                    <Text type="secondary" style={{ display: "block" }}>
                      Imagem carregada do computador (base64 ao guardar).
                    </Text>
                  )}
                <Form.Item
                  name="ImagemURL"
                  noStyle
                  hidden={
                    !!(
                      imagemWatch &&
                      String(imagemWatch).startsWith("data:image/")
                    )
                  }
                >
                  <Input
                    placeholder="Ou cole URL / caminho (ex.: /uploads/<NIF>/Usuarios/....jpg)"
                    allowClear
                  />
                </Form.Item>
              </Space>
            </Space>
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
