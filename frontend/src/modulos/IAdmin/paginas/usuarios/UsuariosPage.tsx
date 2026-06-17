import { useEffect, useMemo, useState, useCallback } from "react";
import { Plus, Search, SquarePen, Trash2 } from "lucide-react";
import {
  Avatar,
  Button,
  Card,
  Input,
  message,
  Popconfirm,
  Space,
  Tag,
  Tooltip,
  theme,
  type TableColumnsType,
} from "antd";

import { Modals, Tables } from "@IAdmin/componentes";
import * as usuariosService from "@IAdmin/servicos/usuariosService";
import type { Usuarios } from "@IAdmin/modelos/Usuarios";
import { UsuariosState } from "@IAdmin/modelos/Enumeradores/UsuariosState";
import { resolveImagemSrc } from "@core/resolveImagemSrc";
import { useRealtimeResource } from "@core/hooks/useRealtimeResource";

import { UsuariosPageAdd, type UsuarioFormValues } from "./UsuariosPageAdd";

import styles from "../estilos/usuariosPage.module.css";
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

function estadoTag(estado: UsuariosState): { color: string; label: string } {
  switch (estado) {
    case UsuariosState.ACTIVO:
      return { color: "green", label: "ACTIVO" };
    case UsuariosState.PREACTIVE:
      return { color: "gold", label: "PRÉ-ACTIVO" };
    case UsuariosState.CANCELADO:
      return { color: "default", label: "CANCELADO" };
    case UsuariosState.EXCLUIDO:
      return { color: "red", label: "EXCLUÍDO" };
    default:
      return { color: "blue", label: String(estado) };
  }
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

function toCreatePayload(v: UsuarioFormValues): Omit<Usuarios, "UsuariosID"> {
  return {
    FirstName: v.FirstName,
    LastName: v.LastName ?? null,
    Email: v.Email,
    Senha: v.Senha ?? null,
    Data: v.Data.toDate(),
    Estado: v.Estado,
    GruposID: v.GruposID,
    NIF: v.NIF ?? null,
    ImagemURL: v.ImagemURL ?? null,
    userMaster: Boolean(v.userMaster),
  };
}

function toUpdatePayload(v: UsuarioFormValues): Partial<Usuarios> {
  const p: Partial<Usuarios> = {
    FirstName: v.FirstName,
    LastName: v.LastName ?? null,
    Email: v.Email,
    Data: v.Data.toDate(),
    Estado: v.Estado,
    GruposID: v.GruposID,
    NIF: v.NIF ?? null,
    ImagemURL: v.ImagemURL ?? null,
    userMaster: Boolean(v.userMaster),
  };
  if (v.Senha && String(v.Senha).trim() !== "") {
    p.Senha = v.Senha;
  }
  return p;
}

export const UsuariosPage: React.FC = () => {
  const { token } = theme.useToken();
  const [messageApi, contextHolder] = message.useMessage();

  const [lista, setLista] = useState<Usuarios[]>([]);
  const [tableLoading, setTableLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Usuarios | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const carregar = useCallback(async () => {
    setTableLoading(true);
    try {
      const res = await usuariosService.listarUsuarios({
        limit: 500,
        offset: 0,
      });
      setLista(res?.data ?? []);
    } catch (error) {
      console.log(error);
      messageApi.error("Erro ao carregar utilizadores");
    } finally {
      setTableLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useRealtimeResource(["usuarios", "grupos"], carregar);

  const openCreate = () => {
    setSelected(null);
    setIsEditMode(false);
    setVisible(true);
  };

  const openEdit = async (row: Usuarios) => {
    setSelected(row);
    setIsEditMode(true);
    setVisible(true);

    const id = row.UsuariosID;
    if (id == null) return;

    try {
      const res = await usuariosService.obterUsuario(id);
      if (res?.data) {
        setSelected((prev) => (prev?.UsuariosID === id ? res.data! : prev));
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

  const handleCreate = async (values: UsuarioFormValues) => {
    try {
      await usuariosService.criarUsuario(toCreatePayload(values));
      messageApi.success("Utilizador criado com sucesso!");
      closeModal();
      carregar();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao criar utilizador"));
    }
  };

  const handleUpdate = async (values: UsuarioFormValues) => {
    if (selected?.UsuariosID == null) return;

    try {
      await usuariosService.atualizarUsuario(
        selected.UsuariosID,
        toUpdatePayload(values),
      );
      messageApi.success("Utilizador actualizado com sucesso!");
      closeModal();
      carregar();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao actualizar utilizador"));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await usuariosService.apagarUsuario(id);
      messageApi.success("Utilizador removido com sucesso!");
      carregar();
    } catch {
      messageApi.error("Erro ao remover utilizador");
    }
  };

  const filtrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter((u) => {
      const nome = [u.FirstName, u.LastName].filter(Boolean).join(" ");
      const grupo = u.Grupos?.Descricao ?? "";
      const blob = [nome, u.Email, u.NIF, String(u.GruposID), grupo]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blob.includes(q);
    });
  }, [lista, search]);

  const columns: TableColumnsType<Usuarios> = [
    {
      title: "Grupo",
      key: "grupo",
      width: 180,
      render: (_, record) =>
        record.Grupos?.Descricao?.trim() || `Grupo #${record.GruposID}`,
    },
    {
      title: "Utilizador",
      key: "nome",
      render: (_, record) => {
        const nome = [record.FirstName, record.LastName]
          .filter(Boolean)
          .join(" ")
          .trim();
        const label = nome || record.Email;
        return (
          <Space>
            <Avatar src={resolveImagemSrc(record.ImagemURL)} size={36}>
              {getInitials(label)}
            </Avatar>
            <span style={{ fontWeight: 600 }}>{label}</span>
          </Space>
        );
      },
    },
    {
      title: "Email",
      dataIndex: "Email",
      key: "Email",
      ellipsis: true,
    },
    {
      title: "Estado",
      dataIndex: "Estado",
      key: "Estado",
      render: (estado: UsuariosState) => {
        const { color, label } = estadoTag(estado);
        return <Tag color={color}>{label}</Tag>;
      },
    },
    {
      title: "NIF",
      dataIndex: "NIF",
      key: "NIF",
      render: (v: string | null | undefined) => v ?? "—",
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
            title="Remover este utilizador?"
            okText="Sim, remover"
            cancelText="Não"
            onConfirm={(e) => {
              e?.stopPropagation?.();
              const id = record.UsuariosID;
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
            placeholder="Pesquisar por nome, email, NIF, grupo..."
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
          Novo utilizador
        </Button>
        {contextHolder}
      </div>

      <Modals
        open={visible}
        title={isEditMode ? "Editar utilizador" : "Novo utilizador"}
        onCancel={closeModal}
        footer={null}
      >
        <UsuariosPageAdd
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
        rowKey={(r) =>
          r.UsuariosID != null
            ? String(r.UsuariosID)
            : `tmp-${r.Email}-${String(r.Data)}`
        }
        pagination={{
          showSizeChanger: false,
          showTotal: (total, range) =>
            `Mostrando ${range[0]} • ${range[1]} de ${total} registos`,
        }}
      />
    </Card>
  );
};
