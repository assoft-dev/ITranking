import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import {
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  Row,
  Select,
  theme,
  message,
  Modal,
  Divider,
  InputNumber,
} from "antd";

import type {
  LicLicencas,
  LicLicencasGuardarInput,
} from "@IAdmin/modelos/LicLicencas";
import type { Usuarios } from "@IAdmin/modelos/Usuarios";
import type { LicPlanos } from "@IAdmin/modelos/LicPlanos";
import type { LicTiposFaturacao } from "@IAdmin/modelos/LicTiposFaturacao";

import { LicTipoFaturacaoNome } from "@IAdmin/modelos/Enumeradores/LicTipoFaturacaoNome";
import { LicencaEstado } from "@IAdmin/modelos/Enumeradores/LicencaEstado";

import * as usuariosService from "@IAdmin/servicos/usuariosService";
import * as licPlanosService from "@IAdmin/servicos/licPlanosService";
import { criarLicTipoFaturacao } from "@IAdmin/servicos/licTiposFaturacaoService";
import * as licTiposFaturacaoService from "@IAdmin/servicos/licTiposFaturacaoService";

import Styles from "../estilos/licencasPage.module.css";

interface LicencaFormValues {
  UsuariosID: number;
  PlanosID: number;
  Tipos_FacturacaoID: number;
  Numero_licenca: string;
  Estado: LicencaEstado;
  Data_inicio: Dayjs;
  Data_fim: Dayjs;
}

interface LicencasPageAddProps {
  initialValues?: Partial<LicLicencas> | null;
  defaultPlanID?: number;
  defaultBillingTypeID?: number;
  isEdit: boolean;
  onCancel: () => void;
  onFinish: (values: LicLicencasGuardarInput) => void | Promise<void>;
}

function gerarNumeroLicenca(): string {
  const data = dayjs().format("YYYYMMDD");
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `LIC-${data}-${rand}`;
}

const parseEnum = <T extends Record<string, string | number>>(enumObj: T) =>
  (Object.keys(enumObj) as (keyof T)[]).map((key) => ({
    label: String(key),
    value: enumObj[key],
  }));

const tipoFacturacaoOptions = parseEnum(LicTipoFaturacaoNome);

export const LicencasPageAdd: React.FC<LicencasPageAddProps> = ({
  initialValues,
  defaultPlanID,
  defaultBillingTypeID,
  isEdit,
  onFinish,
}) => {
  const { token } = theme.useToken();
  const [form] = Form.useForm<LicencaFormValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const [usuarios, setUsuarios] = useState<Usuarios[]>([]);
  const [planos, setPlanos] = useState<LicPlanos[]>([]);
  const [billingTypes, setBillingTypes] = useState<LicTiposFaturacao[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [tipoFacturacaoForm] = Form.useForm<LicTiposFaturacao>();
  const [loadingTipoFacturacao, setLoadingTipoFacturacao] = useState(false);
  const [tipoFacturacaoModalAbrir, setTipoFacturacaoModalAbrir] =
    useState(false);

  const watchedStartDate = Form.useWatch("Data_inicio", form);
  const watchedBillingID = Form.useWatch("Tipos_FacturacaoID", form);

  // Função isolada para recarregar apenas os tipos de faturação após o cadastro
  const atualizarTiposFaturacao = async () => {
    try {
      const resBilling =
        await licTiposFaturacaoService.listarLicTiposFaturacao();
      setBillingTypes(resBilling?.data ?? []);
    } catch {
      messageApi.error("Erro ao atualizar a lista de tipos de faturação.");
    }
  };

  useEffect(() => {
    let active = true;
    const carregarOpcoes = async () => {
      setLoadingOptions(true);
      try {
        const [resUsers, resPlans, resBilling] = await Promise.all([
          usuariosService.listarUsuarios({ limit: 1000 }),
          licPlanosService.listarLicPlanos(),
          licTiposFaturacaoService.listarLicTiposFaturacao(),
        ]);

        if (active) {
          setUsuarios(resUsers?.data ?? []);
          setPlanos(resPlans?.data ?? []);
          setBillingTypes(resBilling?.data ?? []);
        }
      } catch {
        if (active) {
          messageApi.error("Erro ao carregar os dados de configuração.");
        }
      } finally {
        if (active) {
          setLoadingOptions(false);
        }
      }
    };
    carregarOpcoes();
    return () => {
      active = false;
    };
  }, [messageApi]);

  useEffect(() => {
    if (!watchedStartDate || watchedBillingID == null) return;
    const selectedBilling = billingTypes.find(
      (b) => b.Tipos_FacturacaoID === watchedBillingID,
    );
    if (selectedBilling) {
      const meses = selectedBilling.Multiplicador || 1;
      const end = dayjs(watchedStartDate).add(meses, "month");
      form.setFieldValue("Data_fim", end);
    }
  }, [watchedStartDate, watchedBillingID, billingTypes, form]);

  useEffect(() => {
    if (isEdit && initialValues) {
      form.setFieldsValue({
        UsuariosID: initialValues.UsuariosID,
        PlanosID: initialValues.PlanosID,
        Tipos_FacturacaoID: initialValues.Tipos_FacturacaoID,
        Numero_licenca: initialValues.Numero_licenca,
        Estado: initialValues.Estado,
        Data_inicio: dayjs(initialValues.Data_inicio),
        Data_fim: dayjs(initialValues.Data_fim),
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        Numero_licenca: gerarNumeroLicenca(),
        Estado: LicencaEstado.ACTIVO,
        Data_inicio: dayjs(),
        PlanosID: defaultPlanID,
        Tipos_FacturacaoID: defaultBillingTypeID,
      });
    }
  }, [
    form,
    initialValues,
    isEdit,
    defaultPlanID,
    defaultBillingTypeID,
    loadingOptions,
  ]);

  const handleSubmit = (values: LicencaFormValues) => {
    const payload: LicLicencasGuardarInput = {
      UsuariosID: values.UsuariosID,
      PlanosID: values.PlanosID,
      Tipos_FacturacaoID: values.Tipos_FacturacaoID,
      Numero_licenca: values.Numero_licenca,
      Estado: values.Estado,
      Data_inicio: values.Data_inicio.toISOString(),
      Data_fim: values.Data_fim.toISOString(),
    };

    if (isEdit && initialValues?.LicencasID) {
      payload.LicencasID = initialValues.LicencasID;
    }

    onFinish(payload);
  };

  const estadoOptions = Object.entries(LicencaEstado).map(([key, value]) => ({
    label: key.replace(/_/g, " "),
    value,
  }));

  const userOptions = usuarios.map((u) => {
    const nome = [u.FirstName, u.LastName].filter(Boolean).join(" ");
    return {
      value: u.UsuariosID,
      label: `${nome} (${u.Email})`,
    };
  });

  const planoOptions = planos
    .filter((p) => p.Activo)
    .map((p) => ({
      value: p.PlanosID,
      label: `${p.Nome} - ${Number(p.Preco_Mensal).toLocaleString("pt-AO", { minimumFractionDigits: 2 })} Kz/mês`,
    }));

  // Prevenção caso o valor não venha percentual do backend, então multiplicamos por 100
  const billingOptions = billingTypes.map((b) => {
    const valorDesconto =
      b.Desconto > 0 && b.Desconto < 1 ? b.Desconto * 100 : b.Desconto;
    const savings = b.Desconto > 0 ? ` (-${Math.round(valorDesconto)}%)` : "";
    return {
      value: b.Tipos_FacturacaoID,
      label: `${b.Nome}${savings}`,
    };
  });

  const handleAdicionarTipoFaturacao = async (values: LicTiposFaturacao) => {
    setLoadingTipoFacturacao(true);
    try {
      const response = await criarLicTipoFaturacao(values);

      messageApi.success("Período de faturação adicionado com sucesso!");

      await atualizarTiposFaturacao();

      if (response?.data?.Tipos_FacturacaoID) {
        form.setFieldValue(
          "Tipos_FacturacaoID",
          response.data.Tipos_FacturacaoID,
        );
      }

      setTipoFacturacaoModalAbrir(false);
      tipoFacturacaoForm.resetFields();
    } catch (error) {
      console.error("Erro ao adicionar período de faturação:", error);
      messageApi.error(
        "Erro ao adicionar período de faturação. Verifique os dados." + error,
      );
    } finally {
      setLoadingTipoFacturacao(false);
    }
  };

  return (
    <Form<LicencaFormValues>
      form={form}
      layout="vertical"
      requiredMark={!isEdit}
      onFinish={handleSubmit}
      style={{ marginTop: 8 }}
    >
      {contextHolder}
      <Row gutter={[16, 0]}>
        <Col xs={24}>
          <Form.Item
            name="UsuariosID"
            label="Utilizador"
            rules={[{ required: true, message: "Seleccione o utilizador" }]}
          >
            <Select
              options={userOptions}
              placeholder="Pesquisar por nome ou email..."
              showSearch
              optionFilterProp="label"
              loading={loadingOptions}
            />
          </Form.Item>
        </Col>

        <Col xs={24} md={12}>
          <Form.Item
            name="PlanosID"
            label="Plano"
            rules={[{ required: true, message: "Seleccione o plano" }]}
          >
            <Select
              options={planoOptions}
              placeholder="Seleccione o plano"
              loading={loadingOptions}
            />
          </Form.Item>
        </Col>

        <Col xs={24} md={12}>
          <Form.Item
            name="Tipos_FacturacaoID"
            label="Tipo de Faturação (Ciclo)"
            rules={[
              { required: true, message: "Seleccione o tipo de faturação" },
            ]}
          >
            <Select
              options={billingOptions}
              placeholder="Seleccione o ciclo"
              loading={loadingOptions}
              popupRender={(menu) => (
                <>
                  {menu}
                  <Divider style={{ margin: "4px 0" }} />
                  <div style={{ padding: "4px 8px" }}>
                    <Button
                      type="link"
                      icon={<Plus size={15} />}
                      onClick={() => setTipoFacturacaoModalAbrir(true)}
                      style={{ padding: 0, height: "auto" }}
                    >
                      Novo período de faturação
                    </Button>
                  </div>
                </>
              )}
            />
          </Form.Item>
        </Col>

        <Col xs={24} md={12}>
          <Form.Item
            name="Numero_licenca"
            label="Número da Licença"
            rules={[{ required: true, message: "Indique o número da licença" }]}
          >
            <Input placeholder="Código de licença" allowClear />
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
            name="Data_inicio"
            label="Data de Início"
            rules={[{ required: true, message: "Indique a data de início" }]}
          >
            <DatePicker style={{ width: "100%" }} format="DD-MM-YYYY" />
          </Form.Item>
        </Col>

        <Col xs={24} md={12}>
          <Form.Item
            name="Data_fim"
            label="Data de Fim"
            rules={[{ required: true, message: "Indique a data de término" }]}
          >
            <DatePicker style={{ width: "100%" }} format="DD-MM-YYYY" />
          </Form.Item>
        </Col>
      </Row>

      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "flex-end",
          marginTop: 16,
          paddingTop: 16,
          borderTop: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <Button style={{ width: "100%" }} type="primary" htmlType="submit">
          {isEdit ? "Actualizar" : "Guardar"}
        </Button>
      </div>

      <Modal
        title="Novo período de faturação"
        footer={null}
        open={tipoFacturacaoModalAbrir}
        onCancel={() => {
          setTipoFacturacaoModalAbrir(false);
          tipoFacturacaoForm.resetFields();
        }}
        destroyOnHidden
      >
        <Form
          form={tipoFacturacaoForm}
          layout="vertical"
          size="small"
          onFinish={handleAdicionarTipoFaturacao}
        >
          <Form.Item
            name="Nome"
            label="Período"
            rules={[
              {
                required: true,
                message: "O nome do tipo de faturação é obrigatório",
              },
              { min: 3, message: "O nome deve ter pelo menos 3 caracteres" },
            ]}
          >
            <Select
              options={tipoFacturacaoOptions}
              placeholder="Selecione o período"
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>

          <Row gutter={8}>
            <Col span={12}>
              <Form.Item
                initialValue={1}
                name="Multiplicador"
                label="Multiplicador (Meses)"
                rules={[
                  {
                    required: true,
                    message: "Indique o multiplicador",
                  },
                ]}
              >
                <InputNumber min={1} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                initialValue={0}
                name="Desconto"
                label="Desconto (%)"
                rules={[
                  {
                    required: true,
                    message: "Indique o desconto",
                  },
                ]}
              >
                <InputNumber min={0} max={100} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item className={`${Styles.formButton} ${Styles.fullWidthCard}`}>
            <div className={Styles.formActions}>
              <Button
                type="primary"
                className={Styles.submitButton}
                htmlType="submit"
                loading={loadingTipoFacturacao}
              >
                Guardar período de faturação
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </Form>
  );
};
