import { useEffect, useMemo, useState, useCallback } from "react";
import { Plus, Search, SquarePen, Trash2 } from "lucide-react";
import {
  Button,
  Card,
  Input,
  message,
  Popconfirm,
  Tag,
  Tooltip,
  theme,
  Space,
  type TableColumnsType,
} from "antd";

import { Modals, Tables } from "@IAdmin/componentes";
import * as gruposService from "@IAdmin/servicos/gruposService";
import type { Grupos } from "@IAdmin/modelos/Grupos";
import { useRealtimeResource } from "@core/hooks/useRealtimeResource";

import { GruposPageAdd, type GrupoFormValues } from "./GruposPageAdd";

import styles from "../estilos/gruposPage.module.css";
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

export const GruposPage: React.FC = () => {
  const { token } = theme.useToken();
  const [messageApi, contextHolder] = message.useMessage();

  const [lista, setLista] = useState<Grupos[]>([]);
  const [tableLoading, setTableLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Grupos | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const carregar = useCallback(async () => {
    setTableLoading(true);
    try {
      const res = await gruposService.listarGrupos({
        limit: 500,
        offset: 0,
      });
      setLista(res?.data ?? []);
    } catch {
      messageApi.error("Erro ao carregar grupos");
    } finally {
      setTableLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useRealtimeResource(["grupos", "permissoes"], carregar);

  const openCreate = () => {
    setSelected(null);
    setIsEditMode(false);
    setVisible(true);
  };

  const openEdit = async (row: Grupos) => {
    setSelected(row);
    setIsEditMode(true);
    setVisible(true);

    const id = row.GruposID;
    if (id == null) return;

    try {
      const res = await gruposService.obterGrupo(id);
      if (res?.data) {
        setSelected((prev) => (prev?.GruposID === id ? res.data! : prev));
      }
    } catch {
      messageApi.warning(
        "Não foi possível recarregar o registo completo; a edição usa os dados da lista.",
      );
    }
  };

  const closeModal = () => {
    setVisible(false);
    setSelected(null);
    setIsEditMode(false);
  };

  const toPayload = (v: GrupoFormValues): Omit<Grupos, "GruposID"> => ({
    Descricao: v.Descricao ?? null,
    Comentario: v.Comentario ?? null,
    Detalhes: v.Detalhes ?? null,
    PermissionID: v.PermissionID,
  });

  const handleCreate = async (values: GrupoFormValues) => {
    try {
      await gruposService.criarGrupo(toPayload(values));
      messageApi.success("Grupo criado com sucesso!");
      closeModal();
      carregar();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao criar grupo"));
    }
  };

  const handleUpdate = async (values: GrupoFormValues) => {
    if (selected?.GruposID == null) return;

    try {
      await gruposService.atualizarGrupo(selected.GruposID, toPayload(values));
      messageApi.success("Grupo actualizado com sucesso!");
      closeModal();
      carregar();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao actualizar grupo"));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await gruposService.apagarGrupo(id);
      messageApi.success("Grupo removido com sucesso!");
      carregar();
    } catch {
      messageApi.error("Erro ao remover grupo");
    }
  };

  const filtrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter((g) => {
      const blobs = [g.Descricao, g.Comentario, g.Detalhes]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blobs.includes(q);
    });
  }, [lista, search]);

  const columns: TableColumnsType<Grupos> = [
    {
      title: "Descrição",
      dataIndex: "Descricao",
      key: "Descricao",
      render: (v: string | null | undefined) => v ?? "—",
    },
    {
      title: "Comentário",
      dataIndex: "Comentario",
      key: "Comentario",
      ellipsis: true,
      render: (v: string | null | undefined) => v ?? "—",
    },
    {
      title: "Permissão",
      key: "perm",
      render: (_, row) =>
        row.Permissoes?.Description?.trim() ||
        (row.PermissionID != null ? `#${row.PermissionID}` : "—"),
    },
    {
      title: "Utilizadores",
      key: "usuarios",
      align: "center",
      render: (_, row) => (
        <Tag>{Array.isArray(row.Usuarios) ? row.Usuarios.length : 0}</Tag>
      ),
    },
    {
      title: "Acções",
      key: "actions",
      align: "center",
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
          <Popconfirm
            title="Remover este grupo?"
            okText="Sim, remover"
            cancelText="Não"
            onConfirm={(e) => {
              e?.stopPropagation?.();
              const id = record.GruposID;
              if (id != null) handleDelete(id);
            }}
          >
            <Tooltip title="Remover">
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

  return (
    <Card
      className={styles.card}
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
            placeholder="Procurar grupo..."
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
          Novo grupo
        </Button>
        {contextHolder}
      </div>

      <Modals
        open={visible}
        title={isEditMode ? "Editar grupo" : "Novo grupo"}
        onCancel={closeModal}
        footer={null}
      >
        <GruposPageAdd
          initialValues={selected ?? undefined}
          isEdit={isEditMode}
          onCancel={closeModal}
          onFinish={(values) =>
            isEditMode ? handleUpdate(values) : handleCreate(values)
          }
        />
      </Modals>

      <Tables
        columns={columns}
        data={filtrados}
        loading={tableLoading}
        onRowClick={(record) => openEdit(record)}
        rowKey={(r) => String(r.GruposID ?? `tmp-${r.Descricao}`)}
        pagination={{
          showSizeChanger: false,
          showTotal: (total, range) =>
            `Mostrando ${range[0]} • ${range[1]} de ${total} registos`,
        }}
      />
    </Card>
  );
};
