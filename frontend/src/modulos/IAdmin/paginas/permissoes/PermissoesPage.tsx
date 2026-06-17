import { useEffect, useMemo, useState, useCallback } from "react";
import { Plus, Search, SquarePen, Trash2 } from "lucide-react";
import {
  Button,
  Card,
  Col,
  Input,
  message,
  Popconfirm,
  Row,
  Space,
  Tag,
  Tooltip,
  theme,
  Typography,
} from "antd";

import { Modals } from "@IAdmin/componentes";
import * as permissoesService from "@IAdmin/servicos/permissoesService";
import type { Permissoes as PermissoesModel } from "@IAdmin/modelos/Permissoes";
import { useRealtimeResource } from "@core/hooks/useRealtimeResource";

import {
  PermissoesPageAdd,
  PERMISSOES_BOOL_KEYS,
  type PermissaoFormValues,
} from "./PermissoesPageAdd";

import styles from "../estilos/permissoesPage.module.css";
import adminShared from "../estilos/adminShared.module.css";

const { Text } = Typography;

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

function contarPermissoesActivas(p: PermissoesModel): number {
  let n = 0;
  for (const k of PERMISSOES_BOOL_KEYS) {
    if (p[k as keyof PermissoesModel]) n++;
  }
  return n;
}

export const Permissoes: React.FC = () => {
  const { token } = theme.useToken();
  const [messageApi, contextHolder] = message.useMessage();

  const [lista, setLista] = useState<PermissoesModel[]>([]);
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<PermissoesModel | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const res = await permissoesService.listarPermissoes({
        limit: 500,
        offset: 0,
      });
      setLista(res?.data ?? []);
    } catch {
      messageApi.error("Erro ao carregar permissões");
    }
  }, [messageApi]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useRealtimeResource(["permissoes", "grupos"], carregar);

  const openCreate = () => {
    setSelected(null);
    setIsEditMode(false);
    setVisible(true);
  };

  const openEdit = async (row: PermissoesModel) => {
    setSelected(row);
    setIsEditMode(true);
    setVisible(true);

    const id = row.PermissionID;
    if (id == null) return;

    try {
      const res = await permissoesService.obterPermissao(id);
      if (res?.data) {
        setSelected((prev) => (prev?.PermissionID === id ? res.data! : prev));
      }
    } catch {
      messageApi.warning(
        "Não foi possível recarregar o registo completo; a edição usa os dados do cartão.",
      );
    }
  };

  const closeModal = () => {
    setVisible(false);
    setSelected(null);
    setIsEditMode(false);
  };

  const handleCreate = async (values: PermissaoFormValues) => {
    try {
      await permissoesService.criarPermissao(values);
      messageApi.success("Perfil de permissões criado com sucesso!");
      closeModal();
      carregar();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao criar permissões"));
    }
  };

  const handleUpdate = async (values: PermissaoFormValues) => {
    if (selected?.PermissionID == null) return;

    try {
      await permissoesService.atualizarPermissao(selected.PermissionID, values);
      messageApi.success("Perfil actualizado com sucesso!");
      closeModal();
      carregar();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao actualizar permissões"));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await permissoesService.apagarPermissao(id);
      messageApi.success("Perfil removido com sucesso!");
      carregar();
    } catch {
      messageApi.error("Erro ao remover permissões");
    }
  };

  const filtrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter((p) => {
      const desc = (p.Description ?? "").toLowerCase();
      const idStr = String(p.PermissionID ?? "");
      return desc.includes(q) || idStr.includes(q);
    });
  }, [lista, search]);

  return (
    <Card
      style={{
        background: token.colorBgLayout,
        borderRadius: 20,
        border: `1px solid ${token.colorBorder}`,
      }}
      styles={{ body: { padding: 0 } }}
    >
      <div className={adminShared.toolbar}>
        <div className={adminShared.toolbarRow}>
          <Input
            className={adminShared.search}
            placeholder="Pesquisar por descrição ou ID..."
            prefix={<Search size={15} />}
            style={{ background: token.colorBgContainer }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
          />
        </div>
        <Button
          className={adminShared.actionBtn}
          type="primary"
          icon={<Plus size={15} />}
          onClick={openCreate}
        >
          Novo perfil
        </Button>
        {contextHolder}
      </div>

      <Modals
        open={visible}
        width={960}
        title={
          isEditMode
            ? "Editar perfil de permissões"
            : "Novo perfil de permissões"
        }
        onCancel={closeModal}
        footer={null}
      >
        <PermissoesPageAdd
          initialValues={selected ?? undefined}
          isEdit={isEditMode}
          onCancel={closeModal}
          onFinish={(values) =>
            isEditMode ? handleUpdate(values) : handleCreate(values)
          }
        />
      </Modals>

      <div className={styles.cardGrid}>
        <Row gutter={[16, 16]}>
          {filtrados.map((p, index) => {
            const id = p.PermissionID;
            const titulo =
              p.Description?.trim() ||
              (id != null ? `Perfil #${id}` : "Perfil");
            const activas = contarPermissoesActivas(p);

            return (
              <Col
                xs={24}
                sm={12}
                lg={8}
                xl={6}
                key={id != null ? String(id) : `perm-${index}`}
              >
                <Card
                  className={styles.perfilCard}
                  hoverable
                  onClick={() => openEdit(p)}
                  style={{
                    background: token.colorBgContainer,
                    border: `1px solid ${token.colorBorder}`,
                    borderRadius: 12,
                  }}
                  title={titulo}
                  extra={
                    <Space size={4} onClick={(e) => e.stopPropagation()}>
                      <Tooltip title="Editar">
                        <SquarePen
                          style={{
                            cursor: "pointer",
                            color: "#2747ee",
                            width: "1rem",
                          }}
                          onClick={() => openEdit(p)}
                        />
                      </Tooltip>
                      <Popconfirm
                        title="Apagar este perfil de permissões?"
                        okText="Sim, apagar"
                        cancelText="Não"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => {
                          if (id != null) handleDelete(id);
                        }}
                      >
                        <Tooltip title="Apagar">
                          <Trash2
                            style={{
                              cursor: "pointer",
                              color: "#b20020",
                              width: "1rem",
                            }}
                          />
                        </Tooltip>
                      </Popconfirm>
                    </Space>
                  }
                >
                  <Space
                    orientation="vertical"
                    size={4}
                    style={{ width: "100%" }}
                  >
                    {id != null && (
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        ID: {id}
                      </Text>
                    )}
                    <div>
                      <Tag color="processing">{activas} permissões activas</Tag>
                      <Tag color="default">
                        {PERMISSOES_BOOL_KEYS.length - activas} inactivas
                      </Tag>
                    </div>
                  </Space>
                </Card>
              </Col>
            );
          })}
        </Row>

        {filtrados.length === 0 && (
          <Text
            type="secondary"
            style={{ display: "block", textAlign: "center", padding: 24 }}
          >
            Nenhum perfil encontrado.
          </Text>
        )}
      </div>
    </Card>
  );
};
