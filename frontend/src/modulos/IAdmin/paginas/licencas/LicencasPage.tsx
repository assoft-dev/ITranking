import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  Ban,
  Search,
  SquarePen,
  Trash2,
  ShieldCheck,
  FileText,
  Clock,
  Coins,
  Layers,
  Cpu,
  FileCheck,
  CheckCircle2,
  Monitor,
  Plus,
} from "lucide-react";
import dayjs from "dayjs";
import {
  Badge,
  Button,
  Card,
  Col,
  Input,
  message,
  Popconfirm,
  Row,
  Space,
  Tabs,
  Tag,
  Tooltip,
  theme,
  type TableColumnsType,
} from "antd";

import { Modals, Tables } from "@IAdmin/componentes";
import { useRealtimeResource } from "@core/hooks/useRealtimeResource";

import type { LicLicencaVistaCompleta } from "@IAdmin/modelos/LicLicencasConsultas";
import type { LicPlanos } from "@IAdmin/modelos/LicPlanos";
import type { LicTiposFaturacao } from "@IAdmin/modelos/LicTiposFaturacao";
import type { LicFuncionalidades } from "@IAdmin/modelos/LicFuncionalidades";
import type { LicLicencasGuardarInput } from "@IAdmin/modelos/LicLicencas";
import { LicencaEstado } from "@IAdmin/modelos/Enumeradores/LicencaEstado";

import * as licLicencasService from "@IAdmin/servicos/licLicencasService";
import * as licPlanosService from "@IAdmin/servicos/licPlanosService";
import * as licTiposFaturacaoService from "@IAdmin/servicos/licTiposFaturacaoService";
import * as licFuncionalidadesService from "@IAdmin/servicos/licFuncionalidadesService";

import { LicencasPageAdd } from "./LicencasPageAdd";
import { PlanosPageAdd } from "./PlanosPageAdd";

import styles from "../estilos/licencasPage.module.css";
import adminShared from "../estilos/adminShared.module.css";

function apiErrorMessage(err: unknown, fallback: string): string {
  if (
    err &&
    typeof err === "object" &&
    "response" in err &&
    err.response &&
    typeof err.response === "object" &&
    "data" in err.response &&
    err.response.data &&
    typeof err.response.data === "object" &&
    "message" in err.response.data
  ) {
    return String((err.response.data as { message?: string }).message);
  }
  return fallback;
}

function formatKz(value: number): string {
  return (
    (value || 0).toLocaleString("pt-AO", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " Kz"
  );
}

function formatPriceValue(value: number): string {
  return (value || 0).toLocaleString("pt-AO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const LicencasPage: React.FC = () => {
  const { token } = theme.useToken();
  const [messageApi, contextHolder] = message.useMessage();

  const [licenses, setLicenses] = useState<LicLicencaVistaCompleta[]>([]);
  const [plans, setPlans] = useState<LicPlanos[]>([]);
  const [billingTypes, setBillingTypes] = useState<LicTiposFaturacao[]>([]);
  const [features, setFeatures] = useState<LicFuncionalidades[]>([]);

  const [selectedBillingID, setSelectedBillingID] = useState<
    number | undefined
  >(undefined);
  const [defaultPlanID, setDefaultPlanID] = useState<number | undefined>(
    undefined,
  );
  const [defaultBillingID, setDefaultBillingID] = useState<number | undefined>(
    undefined,
  );

  const [selectedPlan, setSelectedPlan] = useState<LicPlanos | null>(null);
  const [planModalVisible, setPlanModalVisible] = useState(false);
  const [isPlanEditMode, setIsPlanEditMode] = useState(false);

  const [tableLoading, setTableLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedLicense, setSelectedLicense] =
    useState<Partial<LicLicencaVistaCompleta> | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState("plans");

  const [expiringCount, setExpiringCount] = useState(0);
  const [revenueTotal, setRevenueTotal] = useState(0);

  const selectedBilling = useMemo(() => {
    if (selectedBillingID == null) return billingTypes[0];
    return billingTypes.find((b) => b.Tipos_FacturacaoID === selectedBillingID);
  }, [selectedBillingID, billingTypes]);

  const carregarDados = useCallback(async () => {
    setTableLoading(true);
    try {
      try {
        await licLicencasService.atualizarEstadosLicencas();
      } catch (err) {
        console.warn("Não foi possível actualizar os estados das licenças automaticamente:", err);
      }

      const [resLic, resPlans, resBilling, resFeat, resExpiring] =
        await Promise.all([
          licLicencasService.listarLicencasVistaCompleta({ limit: 1000 }),
          licPlanosService.listarLicPlanos(),
          licTiposFaturacaoService.listarLicTiposFaturacao(),
          licFuncionalidadesService.listarLicFuncionalidades({ limit: 1000 }),
          licLicencasService.listarLicAExpirar(30),
        ]);

      const lics = resLic?.data ?? [];
      setLicenses(lics);
      setPlans(resPlans?.data ?? []);

      const loadedBilling = resBilling?.data ?? [];
      setBillingTypes(loadedBilling);
      if (loadedBilling.length > 0 && selectedBillingID == null) {
        setSelectedBillingID(loadedBilling[0].Tipos_FacturacaoID);
      }

      setFeatures(resFeat?.data ?? []);
      setExpiringCount(resExpiring?.data?.length || 0);

      const totalRev = lics
        .filter((l) => l.Estado === LicencaEstado.ACTIVO || l.Estado === LicencaEstado.EXPIRANDO)
        .reduce(
          (sum, l) => sum + (Number(l.Valor_Cobrado) / (Number(l.Multiplicador) || 1)),
          0,
        );
      setRevenueTotal(totalRev);
    } catch (error) {
      console.error(error);
      messageApi.error("Erro ao carregar dados de licenciamento" + error);
    } finally {
      setTableLoading(false);
    }
  }, [messageApi, selectedBillingID]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  useRealtimeResource(["licencas", "planos", "tipos-faturacao"], carregarDados);

  const openCreate = (planId?: number, billingId?: number) => {
    setSelectedLicense(null);
    setIsEditMode(false);
    setDefaultPlanID(planId);
    setDefaultBillingID(billingId);
    setVisible(true);
  };

  const openEdit = async (row: LicLicencaVistaCompleta) => {
    setSelectedLicense(row);
    setIsEditMode(true);
    setDefaultPlanID(undefined);
    setDefaultBillingID(undefined);
    setVisible(true);

    try {
      const res = await licLicencasService.obterLicLicenca(row.LicencasID);
      if (res?.data) {
        setSelectedLicense((prev) =>
          prev?.LicencasID === row.LicencasID ? res.data! : prev,
        );
      }
    } catch (error) {
      messageApi.warning(
        "Não foi possível recarregar a licença completa; a edição usa os dados da tabela." +
          error,
      );
    }
  };

  const closeModal = () => {
    setVisible(false);
    setSelectedLicense(null);
    setIsEditMode(false);
    setDefaultPlanID(undefined);
    setDefaultBillingID(undefined);
  };

  const handleCreate = async (payload: LicLicencasGuardarInput) => {
    try {
      await licLicencasService.criarLicLicenca(payload);
      messageApi.success("Licença criada com sucesso!");
      closeModal();
      carregarDados();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao criar licença"));
    }
  };

  const handleUpdate = async (payload: LicLicencasGuardarInput) => {
    if (!payload.LicencasID) return;
    try {
      const { LicencasID, ...rest } = payload;
      await licLicencasService.atualizarLicLicenca(LicencasID, rest);
      messageApi.success("Licença actualizada com sucesso!");
      closeModal();
      carregarDados();
    } catch (err: unknown) {
      messageApi.error(
        apiErrorMessage(err, "Erro ao actualizar licença" + err),
      );
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await licLicencasService.atualizarLicLicenca(id, {
        Estado: LicencaEstado.CANCELADO,
      });
      messageApi.warning("Licença cancelada com sucesso.");
      carregarDados();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao cancelar licença"));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await licLicencasService.apagarLicLicenca(id);
      messageApi.success("Licença removida permanentemente.");
      carregarDados();
    } catch {
      messageApi.error("Erro ao remover licença");
    }
  };

  const openCreatePlan = () => {
    setSelectedPlan(null);
    setIsPlanEditMode(false);
    setPlanModalVisible(true);
  };

  const openEditPlan = (plan: LicPlanos) => {
    setSelectedPlan(plan);
    setIsPlanEditMode(true);
    setPlanModalVisible(true);
  };

  const closePlanModal = () => {
    setPlanModalVisible(false);
    setSelectedPlan(null);
    setIsPlanEditMode(false);
  };

  const handlePlanFinish = async (
    values: Omit<LicPlanos, "PlanosID" | "Criado_Em"> & { features: string[] },
  ) => {
    const { features: planFeatures, ...planPayload } = values;
    try {
      if (isPlanEditMode && selectedPlan?.PlanosID != null) {
        const planId = selectedPlan.PlanosID;
        await licPlanosService.atualizarLicPlano(planId, planPayload);
        const oldFeats = features.filter((f) => f.PlanosID === planId);
        await Promise.all(
          oldFeats.map((f) =>
            f.FuncionalidadesID != null
              ? licFuncionalidadesService.apagarLicFuncionalidade(
                  f.FuncionalidadesID,
                )
              : Promise.resolve(),
          ),
        );

        await Promise.all(
          planFeatures.map((desc, idx) =>
            licFuncionalidadesService.criarLicFuncionalidade({
              PlanosID: planId,
              Descricao: desc,
              Ordem: idx,
            }),
          ),
        );

        messageApi.success("Plano actualizado com sucesso!");
      } else {
        const res = await licPlanosService.criarLicPlano(planPayload);
        const newPlan = res?.data;

        if (newPlan?.PlanosID != null) {
          await Promise.all(
            planFeatures.map((desc, idx) =>
              licFuncionalidadesService.criarLicFuncionalidade({
                PlanosID: newPlan.PlanosID!,
                Descricao: desc,
                Ordem: idx,
              }),
            ),
          );
        }
        messageApi.success("Plano criado com sucesso!");
      }

      closePlanModal();
      carregarDados();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao gravar o plano"));
    }
  };

  const handleDeletePlan = async (planId: number) => {
    try {
      await licPlanosService.apagarLicPlano(planId);
      messageApi.success("Plano removido com sucesso!");
      carregarDados();
    } catch (err: unknown) {
      messageApi.error(
        apiErrorMessage(
          err,
          "Erro ao remover plano. Verifique se existem licenças associadas a este plano.",
        ),
      );
    }
  };

  const calcPrice = (
    plan: LicPlanos,
    billing: LicTiposFaturacao | undefined,
  ) => {
    const monthly = plan.Preco_Mensal || 0;
    if (!billing) return { total: monthly, perMonth: monthly, savingsPct: 0 };

    const mult = billing.Multiplicador || 1;
    const disc = billing.Desconto || 0;
    const total = monthly * mult * (1 - disc);
    return {
      total: total,
      perMonth: total / mult,
      savingsPct: Math.round(disc * 100),
    };
  };

  const handleSelectPlanCard = (planId: number) => {
    openCreate(planId, selectedBilling?.Tipos_FacturacaoID);
    setActiveTab("licenses");
  };

  const getFeaturesForPlan = (planId: number) => {
    return features
      .filter((f) => f.PlanosID === planId)
      .sort((a, b) => a.Ordem - b.Ordem);
  };

  const listFiltrada = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return licenses;
    return licenses.filter((l) => {
      const blobs = [
        l.LicencasID,
        l.Utilizador,
        l.Email,
        l.Plano,
        l.Tipo_Faturacao,
        l.Estado,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blobs.includes(q);
    });
  }, [licenses, search]);

  const activeCount = useMemo(() => {
    return licenses.filter((l) => l.Estado === LicencaEstado.ACTIVO).length;
  }, [licenses]);

  const statsData = useMemo(
    () => [
      {
        label: "Total de Licenças",
        value: String(licenses.length),
        color: "#6366f1",
        icon: <FileText size={20} />,
        iconBg: "rgba(99, 102, 241, 0.1)",
      },
      {
        label: "Licenças Activas",
        value: String(activeCount),
        color: "#10b981",
        icon: <ShieldCheck size={20} />,
        iconBg: "rgba(16, 185, 129, 0.1)",
      },
      {
        label: "A Expirar em Breve",
        value: String(expiringCount),
        color: "#f59e0b",
        icon: <Clock size={20} />,
        iconBg: "rgba(245, 158, 11, 0.1)",
      },
      {
        label: "Receita Mensal",
        value: formatKz(revenueTotal),
        color: "#8b5cf6",
        icon: <Coins size={20} />,
        iconBg: "rgba(139, 92, 246, 0.1)",
      },
    ],
    [licenses.length, activeCount, expiringCount, revenueTotal],
  );

  const getPlanColor = (nome: string) => {
    switch (nome.toUpperCase()) {
      case "BASICO":
      case "BÁSICO":
        return {
          Icon: FileCheck,
          btnClass: styles.btnLight,
          color: "#007bff",
          bg: "#f0f7ff",
          border: "rgba(0, 123, 255, 0.1)",
          popular: false,
        };
      case "PRO":
        return {
          Icon: Cpu,
          btnClass: styles.btnPrimary,
          color: "#2747ee",
          bg: "#f0f7ff",
          border: "rgba(39, 71, 238, 0.2)",
          popular: true,
        };
      case "ENTERPRISE":
        return {
          Icon: Monitor,
          btnClass: styles.btnDark,
          color: "#1a1a1a",
          bg: "#f0f7ff",
          border: "rgba(0, 0, 0, 0.1)",
          popular: false,
        };
      default:
        return {
          Icon: Cpu,
          btnClass: styles.btnLight,
          color: "#595959",
          bg: "#f5f5f5",
          border: "#d9d9d9",
          popular: false,
        };
    }
  };

  const formatEstado = (estado: LicencaEstado) => {
    switch (estado) {
      case LicencaEstado.ACTIVO:
        return <Badge status="success" text="Activo" />;
      case LicencaEstado.EXPIRANDO:
        return <Badge status="warning" text="A expirar" />;
      case LicencaEstado.EXPIRADO:
        return <Badge status="error" text="Expirado" />;
      case LicencaEstado.CANCELADO:
        return <Badge status="default" text="Cancelado" />;
      default:
        return <Badge status="default" text={String(estado)} />;
    }
  };

  const columns: TableColumnsType<LicLicencaVistaCompleta> = [
    {
      title: "ID",
      dataIndex: "LicencasID",
      key: "LicencasID",
      width: 130,
      render: (v) => (
        <span style={{ fontFamily: "monospace", fontSize: 12 }}>{v}</span>
      ),
    },
    {
      title: "Utilizador",
      key: "utilizador",
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.Utilizador}</div>
          <span style={{ color: "#8c8c8c", fontSize: 12 }}>{r.Email}</span>
        </div>
      ),
    },
    {
      title: "Plano",
      dataIndex: "Plano",
      key: "Plano",
      render: (v: string) => {
        const styleCfg = getPlanColor(v);
        return (
          <Tag color={styleCfg.color} style={{ fontWeight: 600 }}>
            {v}
          </Tag>
        );
      },
    },
    {
      title: "Ciclo",
      dataIndex: "Tipo_Faturacao",
      key: "Tipo_Faturacao",
      render: (v: string) => (
        <Tag
          bordered={false}
          style={{ background: "#f5f5f5", color: "#595959" }}
        >
          {v}
        </Tag>
      ),
    },
    {
      title: "Valor Cobrado",
      dataIndex: "Valor_Cobrado",
      key: "Valor_Cobrado",
      render: (v: number) => formatKz(v),
    },
    {
      title: "Estado",
      dataIndex: "Estado",
      key: "Estado",
      render: (v: LicencaEstado) => formatEstado(v),
    },
    {
      title: "Início",
      dataIndex: "Data_inicio",
      key: "Data_inicio",
      width: 110,
      render: (v: string) => dayjs(v).format("DD/MM/YYYY"),
    },
    {
      title: "Fim",
      dataIndex: "Data_fim",
      key: "Data_fim",
      width: 110,
      render: (v: string) => dayjs(v).format("DD/MM/YYYY"),
    },
    {
      title: "Acções",
      key: "actions",
      align: "center",
      width: 120,
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Editar">
            <SquarePen
              style={{ cursor: "pointer", color: "#2747ee", width: "1rem" }}
              onClick={(e) => {
                e.stopPropagation();
                openEdit(record);
              }}
            />
          </Tooltip>

          {(record.Estado === LicencaEstado.ACTIVO ||
            record.Estado === LicencaEstado.EXPIRANDO) && (
            <Popconfirm
              title="Cancelar esta licença?"
              description="O utilizador perderá o acesso."
              okText="Sim, cancelar"
              cancelText="Não"
              onConfirm={(e) => {
                e?.stopPropagation?.();
                handleCancel(record.LicencasID);
              }}
            >
              <Tooltip title="Cancelar licença">
                <Ban
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    cursor: "pointer",
                    color: "#fa8c16",
                    width: "1rem",
                  }}
                />
              </Tooltip>
            </Popconfirm>
          )}

          <Popconfirm
            title="Remover esta licença permanentemente?"
            okText="Sim, remover"
            cancelText="Não"
            okButtonProps={{ danger: true }}
            onConfirm={(e) => {
              e?.stopPropagation?.();
              handleDelete(record.LicencasID);
            }}
          >
            <Tooltip title="Eliminar">
              <Trash2
                onClick={(e) => e.stopPropagation()}
                style={{
                  cursor: "pointer",
                  color: "#b20020",
                  width: "1rem",
                }}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const planFeaturesList = useMemo(() => {
    if (!selectedPlan?.PlanosID) return [];
    return features.filter((f) => f.PlanosID === selectedPlan.PlanosID);
  }, [selectedPlan, features]);

  const tabItems = [
    {
      key: "plans",
      label: (
        <Space size={6}>
          <Layers size={16} />
          <span>Planos e Preços</span>
        </Space>
      ),
      children: (
        <div>
          {billingTypes.length > 0 && (
            <div className={styles.billingHeader}>
              <div className={styles.billingToggle} style={{ margin: 0 }}>
                {billingTypes.map((b) => {
                  const savingsPct = Math.round((b.Desconto || 0) * 100);
                  return (
                    <button
                      key={b.Tipos_FacturacaoID}
                      className={`${styles.billingBtn} ${
                        selectedBilling?.Tipos_FacturacaoID ===
                        b.Tipos_FacturacaoID
                          ? styles.billingBtnActive
                          : ""
                      }`}
                      onClick={() => setSelectedBillingID(b.Tipos_FacturacaoID)}
                    >
                      {b.Nome}
                      {savingsPct > 0 && (
                        <span className={styles.discountPill}>
                          -{savingsPct}%
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className={styles.plansGrid}>
            <Row gutter={[24, 24]}>
              {plans.map((p) => {
                if (p.PlanosID == null) return null;
                const styleCfg = getPlanColor(p.Nome);
                const prices = calcPrice(p, selectedBilling);
                const featList = getFeaturesForPlan(p.PlanosID);

                return (
                  <Col key={p.PlanosID} xs={24} md={12} lg={8}>
                    <div
                      className={`
                        ${styles.planCard} 
                        ${styleCfg.popular ? styles.recommendedCard : ""}
                      `}
                      style={{
                        background: token.colorBgLayout,
                        border: styleCfg.popular
                          ? "2px solid #2747ee"
                          : "1px solid rgba(0, 0, 0, 0.05)",
                      }}
                    >
                      {styleCfg.popular && (
                        <div className={styles.popularBadge}>Mais Popular</div>
                      )}

                      <div className={styles.planHeader}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            marginBottom: "1.5rem",
                          }}
                        >
                          <div
                            className={styles.iconWrapper}
                            style={{ background: styleCfg.bg }}
                          >
                            <styleCfg.Icon
                              className={styles.mainIcon}
                              size={32}
                              strokeWidth={1.5}
                              style={{ color: styleCfg.color }}
                            />
                          </div>
                          <Space size={8} className={styles.planActions}>
                            <Tooltip title="Editar plano">
                              <SquarePen
                                size={16}
                                style={{
                                  cursor: "pointer",
                                  color: token.colorTextDescription,
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditPlan(p);
                                }}
                              />
                            </Tooltip>
                            <Popconfirm
                              title="Remover este plano?"
                              description="Esta acção pode falhar se existirem licenças associadas."
                              okText="Sim, remover"
                              cancelText="Não"
                              okButtonProps={{ danger: true }}
                              onConfirm={(e) => {
                                e?.stopPropagation?.();
                                handleDeletePlan(p.PlanosID!);
                              }}
                            >
                              <Tooltip title="Eliminar plano">
                                <Trash2
                                  size={16}
                                  onClick={(e) => e.stopPropagation()}
                                  style={{
                                    cursor: "pointer",
                                    color: token.colorError,
                                  }}
                                />
                              </Tooltip>
                            </Popconfirm>
                          </Space>
                        </div>
                        <h3
                          className={styles.planTitle}
                          style={{ color: token.colorText }}
                        >
                          {p.Nome}
                        </h3>
                        <p
                          className={styles.planDesc}
                          style={{ color: token.colorTextDescription }}
                        >
                          {p.Descricao || "Sem descrição disponível"}
                        </p>
                      </div>

                      <div className={styles.planPriceSection}>
                        <div className={styles.priceWrapper}>
                          <span
                            className={styles.priceVal}
                            style={{ fontWeight: 600 }}
                          >
                            {formatPriceValue(prices.perMonth)}
                          </span>
                          <span
                            className={styles.pricePeriod}
                            style={{ color: token.colorTextDescription }}
                          >
                            kzs/mês
                          </span>
                        </div>

                        {selectedBilling &&
                          selectedBilling.Nome.toUpperCase() !== "MENSAL" && (
                            <div
                              className={styles.priceTotalDetail}
                              style={{ color: token.colorTextDescription }}
                            >
                              Kz {formatPriceValue(prices.total)} cobrado
                              {selectedBilling.Nome.toLowerCase()}
                            </div>
                          )}

                        {prices.savingsPct > 0 && (
                          <span className={styles.savingsTag}>
                            Economize {prices.savingsPct}%
                          </span>
                        )}
                      </div>

                      <div className={styles.divider} />

                      <ul className={styles.featuresList}>
                        {featList.map((f) => (
                          <li
                            key={f.FuncionalidadesID}
                            className={styles.featureRow}
                          >
                            <CheckCircle2
                              className={styles.checkIcon}
                              size={20}
                              strokeWidth={2.5}
                            />
                            <span style={{ color: token.colorText }}>
                              {f.Descricao}
                            </span>
                          </li>
                        ))}
                        {featList.length === 0 && (
                          <li
                            style={{
                              fontSize: 12,
                              color: token.colorTextDisabled,
                              fontStyle: "italic",
                            }}
                          >
                            Funcionalidades incluídas
                          </li>
                        )}
                      </ul>

                      <Button
                        type="primary"
                        className={`
                          ${styles.button} 
                          ${styleCfg.btnClass}
                        `}
                        onClick={() => handleSelectPlanCard(p.PlanosID!)}
                      >
                        Adicionar Licença
                      </Button>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </div>
        </div>
      ),
    },
    {
      key: "licenses",
      label: (
        <Space size={6}>
          <ShieldCheck size={16} />
          <span>Licenças ({licenses.length})</span>
        </Space>
      ),
      children: (
        <div>
          <div className={styles.licensesHeader}>
            <span style={{ color: "#8c8c8c" }}>
              {activeCount} ativas · {expiringCount} a expirar ·{" "}
              {
                licenses.filter((l) => l.Estado === LicencaEstado.EXPIRADO)
                  .length
              }{" "}
              expiradas
            </span>
          </div>

          <div className={styles.desktopTableContainer}>
            <Tables
              columns={columns}
              data={listFiltrada}
              loading={tableLoading}
              onRowClick={(record) => openEdit(record)}
              rowKey="LicencasID"
              pagination={{
                showSizeChanger: false,
                showTotal: (total, range) =>
                  `Mostrando ${range[0]} • ${range[1]} de ${total} registos`,
              }}
            />
          </div>

          <div className={styles.mobileCardsContainer}>
            {listFiltrada.map((item) => {
              const styleCfg = getPlanColor(item.Plano || "");
              return (
                <div
                  key={item.LicencasID}
                  className={styles.licenseCardMobile}
                  onClick={() => openEdit(item)}
                  style={{ cursor: "pointer" }}
                >
                  <div className={styles.mobileCardHeader}>
                    <span className={styles.mobileCardId}>ID: {item.LicencasID}</span>
                    {formatEstado(item.Estado)}
                  </div>

                  <div className={styles.mobileCardUser}>
                    <div className={styles.mobileCardName}>{item.Utilizador}</div>
                    <div className={styles.mobileCardEmail}>{item.Email}</div>
                  </div>

                  <div className={styles.mobileCardGrid}>
                    <div className={styles.mobileCardField}>
                      <span className={styles.mobileCardLabel}>Plano</span>
                      <span className={styles.mobileCardValue}>
                        <Tag color={styleCfg.color} style={{ fontWeight: 600, margin: 0 }}>
                          {item.Plano}
                        </Tag>
                      </span>
                    </div>

                    <div className={styles.mobileCardField}>
                      <span className={styles.mobileCardLabel}>Ciclo</span>
                      <span className={styles.mobileCardValue}>
                        <Tag variant="filled" style={{ background: "#f5f5f5", color: "#595959", margin: 0 }}>
                          {item.Tipo_Faturacao}
                        </Tag>
                      </span>
                    </div>

                    <div className={styles.mobileCardField}>
                      <span className={styles.mobileCardLabel}>Cobrado</span>
                      <span className={styles.mobileCardValue} style={{ fontWeight: 600 }}>
                        {formatKz(item.Valor_Cobrado)}
                      </span>
                    </div>
                  </div>

                  <div className={styles.mobileCardDates}>
                    <span>
                      <strong>Início:</strong> {dayjs(item.Data_inicio).format("DD/MM/YYYY")}
                    </span>
                    <span>
                      <strong>Fim:</strong> {dayjs(item.Data_fim).format("DD/MM/YYYY")}
                    </span>
                  </div>

                  <div className={styles.mobileCardActions} onClick={(e) => e.stopPropagation()}>
                    <Tooltip title="Editar">
                      <SquarePen
                        style={{ cursor: "pointer", color: "#2747ee", width: "1.2rem", height: "1.2rem" }}
                        onClick={() => openEdit(item)}
                      />
                    </Tooltip>

                    {(item.Estado === LicencaEstado.ACTIVO ||
                      item.Estado === LicencaEstado.EXPIRANDO) && (
                      <Popconfirm
                        title="Cancelar esta licença?"
                        description="O utilizador perderá o acesso."
                        okText="Sim, cancelar"
                        cancelText="Não"
                        onConfirm={() => handleCancel(item.LicencasID)}
                      >
                        <Tooltip title="Cancelar licença">
                          <Ban
                            style={{
                              cursor: "pointer",
                              color: "#fa8c16",
                              width: "1.2rem",
                              height: "1.2rem"
                            }}
                          />
                        </Tooltip>
                      </Popconfirm>
                    )}

                    <Popconfirm
                      title="Remover esta licença permanentemente?"
                      okText="Sim, remover"
                      cancelText="Não"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => handleDelete(item.LicencasID)}
                    >
                      <Tooltip title="Eliminar">
                        <Trash2
                          style={{
                            cursor: "pointer",
                            color: "#b20020",
                            width: "1.2rem",
                            height: "1.2rem"
                          }}
                        />
                      </Tooltip>
                    </Popconfirm>
                  </div>
                </div>
              );
            })}
            {listFiltrada.length === 0 && (
              <div style={{ textAlign: "center", padding: 24, color: "#8c8c8c" }}>
                Nenhuma licença encontrada.
              </div>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <Card
      style={{
        background: token.colorBgLayout,
        borderRadius: 20,
        border: `1px solid ${token.colorBorder}`,
      }}
      styles={{ body: { padding: 0 } }}
    >
      <div
        className={adminShared.toolbar}
        style={{ border: "none", boxShadow: "none", marginBottom: 0 }}
      >
        <div className={adminShared.toolbarRow}>
          <Input
            className={adminShared.search}
            placeholder="Pesquisar por utilizador, email, plano..."
            prefix={<Search size={15} />}
            style={{ background: token.colorBgContainer }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
          />
        </div>
        {activeTab === "plans" ? (
          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={openCreatePlan}
          >
            Novo Plano
          </Button>
        ) : (
          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => openCreate()}
          >
            Nova Licença
          </Button>
        )}
        {contextHolder}
      </div>

      <div className={styles.pagePaddingContainer}>
        <Row gutter={[16, 16]} className={styles.metricsContainer}>
          {statsData.map((s) => (
            <Col key={s.label} xs={24} sm={12} md={6}>
              <div
                className={styles.statCard}
                style={{
                  background: token.colorBgContainer,
                  borderColor: token.colorBorder,
                  borderRadius: token.borderRadiusLG,
                }}
              >
                <div>
                  <div className={styles.statTitle}>{s.label}</div>
                  <div className={styles.statValue} style={{ color: s.color }}>
                    {s.value}
                  </div>
                </div>
                <div
                  className={styles.statIconBox}
                  style={{ background: s.iconBg, color: s.color }}
                >
                  {s.icon}
                </div>
              </div>
            </Col>
          ))}
        </Row>

        <Card
          className={styles.innerCard}
          style={{
            borderRadius: 16,
            background: token.colorBgContainer,
            border: `1px solid ${token.colorBorder}`,
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.01)",
          }}
        >
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems}
            size="large"
          />
        </Card>
      </div>

      {/* Licença Modal */}
      <Modals
        open={visible}
        title={isEditMode ? "Editar licença" : "Adicionar nova licença"}
        onCancel={closeModal}
        footer={null}
        width={600}
      >
        <LicencasPageAdd
          initialValues={selectedLicense}
          defaultPlanID={defaultPlanID}
          defaultBillingTypeID={defaultBillingID}
          isEdit={isEditMode}
          onCancel={closeModal}
          onFinish={(values) =>
            isEditMode ? handleUpdate(values) : handleCreate(values)
          }
        />
      </Modals>

      {/* Plano Modal */}
      <Modals
        open={planModalVisible}
        title={isPlanEditMode ? "Editar Plano" : "Cadastrar Novo Plano"}
        onCancel={closePlanModal}
        footer={null}
        width={600}
      >
        <PlanosPageAdd
          initialValues={selectedPlan}
          initialFeatures={planFeaturesList}
          isEdit={isPlanEditMode}
          onCancel={closePlanModal}
          onFinish={handlePlanFinish}
        />
      </Modals>
    </Card>
  );
};
