import { useEffect, useMemo, useState, useCallback } from "react";
import { Plus, Search, SquarePen, Trash2 } from "lucide-react";
import {
  Avatar,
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
import * as empresasService from "@IAdmin/servicos/empresasService";
import type { Empresa } from "@IAdmin/modelos/Empresa";
import { resolveImagemSrc } from "@core/resolveImagemSrc";
import { useRealtimeResource } from "@core/hooks/useRealtimeResource";

import {
  EmpresaClientesPageAdd,
  type EmpresaClientesCriarPayload,
} from "./EmpresaClientesPageAdd";

import styles from "../estilos/empresaPage.module.css";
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

export const EmpresaClientesPage: React.FC = () => {
  const { token } = theme.useToken();
  const [messageApi, contextHolder] = message.useMessage();

  const [lista, setLista] = useState<Empresa[]>([]);
  const [tableLoading, setTableLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Empresa | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const carregar = useCallback(async () => {
    setTableLoading(true);
    try {
      const res = await empresasService.listarEmpresas();
      setLista(res?.data ?? []);
    } catch {
      messageApi.error("Erro ao carregar empresas");
    } finally {
      setTableLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useRealtimeResource(["empresas"], carregar);

  const openCreate = () => {
    setSelected(null);
    setIsEditMode(false);
    setVisible(true);
  };

  const openEdit = async (row: Empresa) => {
    setSelected(row);
    setIsEditMode(true);
    setVisible(true);

    const id = row.EmpresaID;
    if (!id) return;

    try {
      const res = await empresasService.obterEmpresa(id);
      if (res?.data) {
        setSelected((prev) =>
          prev?.EmpresaID === id ? res.data! : prev,
        );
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

  const handleCreate = async (values: Empresa) => {
    const { EmpresaID: _id, EmpresaEnderecos: _end, ...payload } = values;
    try {
      await empresasService.criarEmpresa(payload as EmpresaClientesCriarPayload);
      messageApi.success("Empresa criada com sucesso!");
      closeModal();
      carregar();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao criar empresa"));
    }
  };

  const handleUpdate = async (values: Empresa) => {
    if (!selected?.EmpresaID) return;

    const { EmpresaID: _id, EmpresaEnderecos: _end, ...payload } = values;
    try {
      await empresasService.atualizarEmpresa(selected.EmpresaID, payload);
      messageApi.success("Empresa actualizada com sucesso!");
      closeModal();
      carregar();
    } catch (err: unknown) {
      messageApi.error(apiErrorMessage(err, "Erro ao actualizar empresa"));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await empresasService.apagarEmpresa(id);
      messageApi.success("Empresa removida com sucesso!");
      carregar();
    } catch {
      messageApi.error("Erro ao remover empresa");
    }
  };

  const filtrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter((e) => {
      const blobs = [
        e.Referencias,
        e.NIF,
        e.Email,
        e.Telemovel,
        e.Ramo,
        e.EstabelecimentoComercial,
        e.Rua,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return blobs.includes(q);
    });
  }, [lista, search]);

  const columns: TableColumnsType<Empresa> = [
    {
      title: "Logo",
      key: "Photos_1",
      width: 80,
      align: "center",
      render: (_, row) => {
        const label = (row.Referencias ?? row.NIF ?? "?")
          .toString()
          .slice(0, 2);
        return (
          <Avatar
            shape="square"
            size={44}
            src={resolveImagemSrc(row.Photos_1)}
            style={{ fontSize: 14 }}
          >
            {label}
          </Avatar>
        );
      },
    },
    {
      title: "Referências",
      dataIndex: "Referencias",
      key: "Referencias",
      render: (v: string | null) => v ?? "—",
    },
    {
      title: "NIF",
      dataIndex: "NIF",
      key: "NIF",
      render: (v: string | null) => (
        <span style={{ fontFamily: "monospace" }}>{v ?? "—"}</span>
      ),
    },
    {
      title: "Ramo",
      dataIndex: "Ramo",
      key: "Ramo",
      render: (v: string | null) => v ?? "—",
    },
    {
      title: "Email",
      dataIndex: "Email",
      key: "Email",
      render: (v: string | null) => v ?? "—",
    },
    {
      title: "Telemóvel",
      dataIndex: "Telemovel",
      key: "Telemovel",
      render: (v: string | null) => v ?? "—",
    },
    {
      title: "Estado",
      dataIndex: "Estado",
      key: "Estado",
      render: (estado: boolean) => (
        <Tag color={estado ? "green" : "red"}>
          {estado ? "ACTIVO" : "INACTIVO"}
        </Tag>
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
            title="Remover esta empresa?"
            okText="Sim, remover"
            cancelText="Não"
            onConfirm={(e) => {
              e?.stopPropagation?.();
              if (record.EmpresaID) handleDelete(record.EmpresaID);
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
            placeholder="Procurar empresa..."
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
          Nova empresa
        </Button>
        {contextHolder}
      </div>

      <Modals
        open={visible}
        title={isEditMode ? "Editar empresa" : "Nova empresa"}
        onCancel={closeModal}
        footer={null}
      >
        <EmpresaClientesPageAdd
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
        rowKey="EmpresaID"
        pagination={{
          showSizeChanger: false,
          showTotal: (total, range) =>
            `Mostrando ${range[0]} • ${range[1]} de ${total} registos`,
        }}
      />
    </Card>
  );
};
