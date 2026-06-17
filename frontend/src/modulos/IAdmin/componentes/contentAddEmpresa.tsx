import React, { useEffect, useMemo, useState } from "react";
import { IdCard, Info, Plus, Smartphone, UserRoundPen } from "lucide-react";
import { SearchOutlined } from "@ant-design/icons";
import {
  Form,
  Input,
  Select,
  Card,
  Row,
  Col,
  Checkbox,
  Upload,
  Image,
  Spin,
  Button,
  message,
  Space,
} from "antd";

import type { Empresa } from "@IAdmin/modelos/Empresa";
import type { UploadFile } from "antd/es/upload/interface";

import { obterContribuintePorNIF } from "@core/apiagtServices";
import { resolveImagemSrc } from "@core/resolveImagemSrc";
import { normalizeEnumToFormValue } from "@core/functions/conversaoEnum";

import {
  garantirWebsiteHttps,
  MENSAGEM_ERRO_EMAIL,
  MENSAGEM_ERRO_NIF,
  MENSAGEM_ERRO_WEBSITE,
  stripWebsiteSchemeParaCampo,
  validarEmail,
  validarNif,
  validarWebsiteComPrefixoHttps,
} from "@core/ValidateHelps";

import { Provincias } from "@IAdmin/modelos/Enumeradores/Provincias";
import { Regimes } from "@IAdmin/modelos/Enumeradores/Regimes";
import { ComercioType } from "@IAdmin/modelos/Enumeradores/ComercioType";
import { FacturacaoType, FacturacaoTypeLegacyFromDb } from "@IAdmin/modelos/Enumeradores/FacturacaoType";
import { Moeda } from "@IAdmin/modelos/Enumeradores/Moeda";
import { Anos } from "@IAdmin/modelos/Enumeradores/Anos";
import { Regiao } from "@IAdmin/modelos/Enumeradores/Regiao";

import Styles from "./contentModalAdd.module.css";

interface ContentAddEmpresaProps {
  empresa?: Partial<Empresa>;
  isEdit: boolean;
  onFinish: (values: Empresa) => void;
  onCancel: () => void;
  isComercial?: boolean;
}

const parseEnum = <T extends Record<string, string | number | boolean>>(
  enumObj: T,
) =>
  (Object.keys(enumObj) as (keyof T)[]).map((key) => ({
    label: String(key),
    value: enumObj[key],
  }));

const provinciasOptions = parseEnum(Provincias);
const regimesOptions = parseEnum(Regimes);
const comercioTypeOptions = parseEnum(ComercioType);
const anosOptions = parseEnum(Anos);
const facturacaoTypeOptions = parseEnum(FacturacaoType);

function normalizeFacturacaoTypeValue(v: unknown): number | undefined {
  return (
    normalizeEnumToFormValue(FacturacaoType, v) ??
    (typeof v === "string" ? FacturacaoTypeLegacyFromDb[v.trim()] : undefined)
  );
}
const regiaoOptions = parseEnum(Regiao);
const moedaOptions = parseEnum(Moeda);

const TELEFONE_AO_REGEX = /^\(\+244\) 9\d{8}$/;
const MENSAGEM_ERRO_TELEFONE_AO =
  "Indique o telefone no formato (+244) 937097905.";

function normalizeTelemovelValue(raw: unknown): string | undefined {
  if (raw == null) return undefined;
  const s = String(raw).trim();
  if (!s) return undefined;

  if (TELEFONE_AO_REGEX.test(s)) return s;

  const digits = s.replace(/\D/g, "");
  const localDigits = digits.startsWith("244")
    ? digits.slice(3, 12)
    : digits.slice(0, 9);
  if (localDigits) return `(+244) ${localDigits}`;

  return s;
}

function maskTelemovelValue(raw: unknown): string | undefined {
  if (raw == null) return undefined;
  const s = String(raw).trim();
  if (!s) return undefined;

  const digits = s.replace(/\D/g, "");
  const isPrefixedValue = s.startsWith("(+244)") || s.startsWith("+244");
  const localDigits =
    isPrefixedValue && digits.startsWith("244")
      ? digits.slice(3, 12)
      : digits.slice(0, 9);

  return localDigits ? `(+244) ${localDigits}` : undefined;
}

function validarTelefoneAo(value: unknown): Promise<void> {
  const s = value == null ? "" : String(value).trim();
  if (!s) return Promise.resolve();

  return TELEFONE_AO_REGEX.test(s)
    ? Promise.resolve()
    : Promise.reject(new Error(MENSAGEM_ERRO_TELEFONE_AO));
}

function photos1ToUploadUrl(
  path: string | null | undefined,
): string | undefined {
  return resolveImagemSrc(path);
}

export const ContentAddEmpresa: React.FC<ContentAddEmpresaProps> = ({
  empresa,
  isEdit,
  onFinish,
  isComercial = false,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = React.useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const [logoFileList, setLogoFileList] = useState<UploadFile[]>(() =>
    empresa?.Photos_1
      ? [
          {
            uid: "-1",
            name: "logo.png",
            status: "done",
            url: photos1ToUploadUrl(empresa.Photos_1) ?? empresa.Photos_1,
          },
        ]
      : [],
  );

  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null);

  const logoPreviewSrc = useMemo(() => {
    const f = logoFileList[0];
    if (!f) return undefined;
    if (f.originFileObj instanceof File) {
      return previewObjectUrl ?? undefined;
    }
    if (f.thumbUrl) return f.thumbUrl;
    if (f.url) return photos1ToUploadUrl(f.url) ?? f.url;
    return undefined;
  }, [logoFileList, previewObjectUrl]);

  useEffect(() => {
    const f = logoFileList[0];
    if (f?.originFileObj instanceof File) {
      const url = URL.createObjectURL(f.originFileObj);
      setPreviewObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewObjectUrl(null);
    return undefined;
  }, [logoFileList]);

  // Formata valores iniciais: enumeradores alinhados a `Empresa.ts` para os Select com valor numérico
  useEffect(() => {
    if (empresa) {
      const formattedValues = {
        ...empresa,
        Regime:
          normalizeEnumToFormValue(Regimes, empresa.Regime) ?? empresa.Regime,
        ComercioType:
          normalizeEnumToFormValue(ComercioType, empresa.ComercioType) ??
          empresa.ComercioType,
        Moeda: normalizeEnumToFormValue(Moeda, empresa.Moeda) ?? empresa.Moeda,
        FiscalYear:
          normalizeEnumToFormValue(Anos, empresa.FiscalYear) ??
          empresa.FiscalYear,
        FacturacaoType:
          normalizeFacturacaoTypeValue(empresa.FacturacaoType) ??
          empresa.FacturacaoType,
        Regiao:
          normalizeEnumToFormValue(Regiao, empresa.Regiao) ?? empresa.Regiao,
        RegiaoLocal:
          normalizeEnumToFormValue(Provincias, empresa.RegiaoLocal) ??
          empresa.RegiaoLocal,
        Telemovel: normalizeTelemovelValue(empresa.Telemovel),
        WebSite: stripWebsiteSchemeParaCampo(empresa.WebSite ?? undefined),
      };

      form.setFieldsValue(formattedValues);
      if (empresa.Photos_1) {
        setLogoFileList([
          {
            uid: "-1",
            name: "logo.png",
            status: "done",
            url: photos1ToUploadUrl(empresa.Photos_1) ?? empresa.Photos_1,
          },
        ]);
      } else {
        setLogoFileList([]);
      }
    } else {
      form.resetFields();
      setLogoFileList([]);
    }
  }, [empresa, form]);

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

      const patches: Record<string, unknown> = {};

      // Só preenche se ainda não houver valor no formulário (evita sobrescrever input do utilizador)
      const referenciaAtual = form.getFieldValue("Referencias");
      if (
        (referenciaAtual === undefined ||
          referenciaAtual === null ||
          String(referenciaAtual).trim() === "") &&
        data.nome
      ) {
        patches.Referencias = data.nome;
      }

      const regimeAtual = form.getFieldValue("Regime");
      const regimeNormalizado = normalizeEnumToFormValue(
        Regimes,
        data.regimeIva,
      );
      if (
        (regimeAtual === undefined ||
          regimeAtual === null ||
          regimeAtual === "") &&
        regimeNormalizado !== undefined
      ) {
        patches.Regime = regimeNormalizado;
      }

      if (Object.keys(patches).length > 0) {
        form.setFieldsValue(patches);
      }

      messageApi.success("NIF consultado com sucesso.");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : null;
      messageApi.error(errorMessage || "Não foi possível consultar o NIF.");
    }
    setLoading(false);
  };

  const handleSubmit = async (values: Record<string, unknown>) => {
    setLoading(true);
    try {
      let logoFinal = empresa?.Photos_1;
      if (logoFileList.length > 0 && logoFileList[0].originFileObj) {
        logoFinal = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.readAsDataURL(logoFileList[0].originFileObj as File);
          reader.onload = () => resolve(reader.result as string);
        });
      }

      const payload = {
        ...empresa,
        ...values,
        FiscalYear:
          normalizeEnumToFormValue(Anos, values.FiscalYear) ??
          values.FiscalYear,
        FacturacaoType:
          normalizeFacturacaoTypeValue(values.FacturacaoType) ??
          values.FacturacaoType,
        WebSite:
          garantirWebsiteHttps(values.WebSite as string | null | undefined) ??
          undefined,
        Photos_1: logoFinal || empresa?.Photos_1,
      };

      console.log("Payload enviado:", payload);

      onFinish(payload as Empresa);
    } catch {
      messageApi.error("Erro ao salvar dados");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={Styles.contentModalAdd}>
      {contextHolder}
      <Form
        form={form}
        layout="vertical"
        size="small"
        onFinish={handleSubmit}
        onFinishFailed={(err) => console.log("Erros:", err)}
        style={{ width: "100%" }}
      >
        <div className={Styles.sectionsContainer}>
          {/* PERFIL */}
          <Card
            size="small"
            title={
              <span className={Styles.titleCard}>
                <UserRoundPen size={15} style={{ marginRight: 8 }} />
                Perfil
              </span>
            }
            className={`${Styles.sectionCard} ${Styles.erpCard}`}
          >
            <>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="Referencias"
                    label="Referência"
                    rules={[
                      {
                        required: true,
                        message: "Informe a denominação da empresa",
                      },
                      {
                        max: 200,
                        min: 1,
                      },
                    ]}
                  >
                    <Input
                      placeholder="Referência"
                      maxLength={200}
                      minLength={1}
                      allowClear
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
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
                      maxLength={15}
                      suffix={
                        loading ? <SearchOutlined spin /> : <SearchOutlined />
                      }
                      disabled={loading}
                      allowClear
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="Moeda"
                    label="Moeda"
                  >
                    <Select
                      placeholder="Seleccione a moeda"
                      showSearch
                      options={moedaOptions}
                      allowClear
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="FiscalYear"
                    label="Ano Fiscal"
                  >
                    <Select
                      placeholder="Seleccione o ano fiscal"
                      options={anosOptions}
                      showSearch
                      allowClear
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="Regime"
                    label="Regime"
                  >
                    <Select
                      placeholder="Regime"
                      showSearch
                      filterOption={(input, option) =>
                        (option?.label ?? "")
                          .toString()
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                      options={regimesOptions}
                      allowClear
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="ComercioType"
                    label="Comércio"
                    rules={[
                      { required: true, message: "Informe o tipo de comércio" },
                    ]}
                  >
                    <Select
                      placeholder="Tipo de comércio"
                      showSearch
                      filterOption={(input, option) =>
                        (option?.label ?? "")
                          .toString()
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                      options={comercioTypeOptions}
                      allowClear
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="Estado"
                    valuePropName="checked"
                    initialValue={true}
                  >
                    <Checkbox>Activo</Checkbox>
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="QrGererected"
                    valuePropName="checked"
                    initialValue={true}
                  >
                    <Checkbox>QR nos documentos</Checkbox>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item className={Styles.erpItem} label="Logotipo">
                <Upload
                  listType="picture-card"
                  accept="image/*"
                  fileList={logoFileList}
                  beforeUpload={() => false}
                  onChange={({ fileList }) => {
                    const next = fileList.map((f) => {
                      if (
                        f.originFileObj instanceof File &&
                        !f.thumbUrl &&
                        !f.url
                      ) {
                        return {
                          ...f,
                          thumbUrl: URL.createObjectURL(f.originFileObj),
                        };
                      }
                      return f;
                    });
                    setLogoFileList(next);
                  }}
                  onRemove={() => setLogoFileList([])}
                  maxCount={1}
                  showUploadList={{ showPreviewIcon: true }}
                >
                  {logoFileList.length < 1 && (
                    <div>
                      <Plus size={14} />
                      <div style={{ marginTop: 8 }}>Upload</div>
                    </div>
                  )}
                </Upload>
                {logoPreviewSrc ? (
                  <div style={{ marginTop: 12 }}>
                    <div
                      style={{
                        fontSize: 12,
                        color: "rgba(0,0,0,0.45)",
                        marginBottom: 8,
                      }}
                    >
                      Pré-visualização
                    </div>
                    <Image
                      src={logoPreviewSrc}
                      alt="Logótipo da empresa"
                      style={{
                        maxHeight: 180,
                        maxWidth: "100%",
                        objectFit: "contain",
                        borderRadius: 8,
                        border: "1px solid #d9d9d9",
                        display: "block",
                        background: "#fafafa",
                      }}
                      placeholder={
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minHeight: 140,
                            width: "100%",
                            maxWidth: 320,
                            background: "#f5f5f5",
                            borderRadius: 8,
                          }}
                        >
                          <Spin tip="A carregar imagem…" />
                        </div>
                      }
                    />
                  </div>
                ) : null}
              </Form.Item>
            </>
          </Card>

          {/* ENDEREÇOS */}
          <Card
            size="small"
            title={
              <span className={Styles.titleCard}>
                <Smartphone size={15} style={{ marginRight: 8 }} />
                Contactos e facturação
              </span>
            }
            className={`${Styles.sectionCard} ${Styles.erpCard}`}
          >
            <>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="Telemovel"
                    label="Telemóvel"
                    getValueFromEvent={(event) =>
                      maskTelemovelValue(event.target.value)
                    }
                    rules={[
                      {
                        validator: (_, value) => validarTelefoneAo(value),
                      },
                    ]}
                  >
                    <Input
                      placeholder="(+244) 937097905"
                      maxLength={16}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="Email"
                    label="E-mail"
                    rules={[
                      {
                        validator: (_, value) => {
                          const s =
                            value === undefined || value === null
                              ? ""
                              : String(value).trim();
                          if (!s) return Promise.resolve();
                          return validarEmail(s)
                            ? Promise.resolve()
                            : Promise.reject(new Error(MENSAGEM_ERRO_EMAIL));
                        },
                      },
                    ]}
                  >
                    <Input placeholder="example@email.com" allowClear />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item className={Styles.erpItem} name="Rua" label="Rua">
                <Input placeholder="Rua" allowClear />
              </Form.Item>

              <Form.Item
                className={Styles.erpItem}
                name="WebSite"
                label="Website"
                rules={[
                  {
                    validator: (_, value) => {
                      const s =
                        value === undefined || value === null
                          ? ""
                          : String(value).trim();
                      if (!s) return Promise.resolve();
                      return validarWebsiteComPrefixoHttps(s)
                        ? Promise.resolve()
                        : Promise.reject(new Error(MENSAGEM_ERRO_WEBSITE));
                    },
                  },
                ]}
              >
                <Space.Compact style={{ width: "100%" }}>
                  <Input value="https://" disabled style={{ width: 90 }} />
                  <Input placeholder="exemplo.ao" allowClear />
                </Space.Compact>
              </Form.Item>

              <Form.Item
                className={Styles.erpItem}
                name="FacturacaoType"
                label="Tipo de facturação"
                rules={[
                  { required: true, message: "Informe o tipo de facturação" },
                ]}
              >
                <Select
                  placeholder="Tipo de facturação"
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? "")
                      .toString()
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  options={facturacaoTypeOptions}
                  allowClear
                  disabled={isComercial}
                />
              </Form.Item>
            </>
          </Card>

          {/* BANCOS */}
          <Card
            size="small"
            title={
              <span className={Styles.titleCard}>
                <IdCard size={15} style={{ marginRight: 8 }} />
                Conta bancária
              </span>
            }
            className={`${Styles.sectionCard} ${Styles.erpCard}`}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  className={Styles.erpItem}
                  name="Banco_1"
                  label="Banco 1"
                >
                  <Input placeholder="Conta Bancária" allowClear />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  className={Styles.erpItem}
                  name="Banco_2"
                  label="Banco 2"
                >
                  <Input placeholder="Conta Bancária" allowClear />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  className={Styles.erpItem}
                  name="Banco_3"
                  label="Banco 3"
                >
                  <Input placeholder="Conta Bancária" allowClear />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  className={Styles.erpItem}
                  name="Banco_4"
                  label="Banco 4"
                >
                  <Input placeholder="Conta Bancária" allowClear />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* DETALHES */}
          <Card
            size="small"
            title={
              <span className={Styles.titleCard}>
                <Info size={15} style={{ marginRight: 8 }} />
                Informações adicionais
              </span>
            }
            className={`${Styles.sectionCard} ${Styles.erpCard}`}
          >
            <>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="Regiao"
                    label="Região"
                    rules={[{ required: true, message: "Informe a região" }]}
                  >
                    <Select
                      placeholder="Região"
                      filterOption={(input, option) =>
                        (option?.label ?? "")
                          .toString()
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                      options={regiaoOptions}
                      showSearch
                      allowClear
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item
                    className={Styles.erpItem}
                    name="RegiaoLocal"
                    label="Localidade"
                    rules={[
                      { required: true, message: "Informe a localidade" },
                    ]}
                  >
                    <Select
                      placeholder="Localidade"
                      filterOption={(input, option) =>
                        (option?.label ?? "")
                          .toString()
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                      options={provinciasOptions}
                      showSearch
                      allowClear
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                className={Styles.erpItem}
                name="EstabelecimentoComercial"
                label="Estabelecimento comercial"
                rules={[
                  { required: true, message: "Informe o estabelecimento" },
                ]}
              >
                <Input placeholder="Estabelecimento comercial" allowClear />
              </Form.Item>

              <Form.Item
                className={Styles.erpItem}
                name="Validade_Proforma"
                label="Validade Proforma"
              >
                <Input placeholder="Validade da proforma" allowClear />
              </Form.Item>
            </>
          </Card>

          {/* BOTÕES */}
          <Form.Item className={Styles.formButton}>
            <div className={Styles.formActions}>
              <Button
                type="primary"
                className={Styles.submitButton}
                loading={loading}
                htmlType="submit"
              >
                {isEdit ? "Actualizar" : "Criar"}
              </Button>
            </div>
          </Form.Item>
        </div>
      </Form>
    </div>
  );
};
