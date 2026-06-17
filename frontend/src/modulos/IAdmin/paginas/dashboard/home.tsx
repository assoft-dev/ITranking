import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Col, Row, Spin, Statistic, theme } from "antd";
import { Building2, ScrollText, ShieldCheck, UsersRound } from "lucide-react";

import * as empresasService from "@IAdmin/servicos/empresasService";
import * as usuariosService from "@IAdmin/servicos/usuariosService";
import * as licLicencasService from "@IAdmin/servicos/licLicencasService";

import styles from "../estilos/home.module.css";

export const HomeAppAdmin: React.FC = () => {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ empresas: 0, usuarios: 0, licencas: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [empRes, usrRes, licRes] = await Promise.all([
        empresasService.listarEmpresas(),
        usuariosService.listarUsuarios({ limit: 500 }),
        licLicencasService.listarLicencasVistaCompleta({ limit: 500 }),
      ]);
      setStats({
        empresas: empRes.data?.length ?? 0,
        usuarios: usrRes.data?.length ?? 0,
        licencas: licRes.data?.length ?? 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const cards = [
    { key: "usuarios", title: "Utilizadores", value: stats.usuarios, icon: <UsersRound size={20} />, path: "/admin/usuarios" },
    { key: "empresas", title: "Empresas", value: stats.empresas, icon: <Building2 size={20} />, path: "/admin/empresa-clientes" },
    { key: "licencas", title: "Licenças", value: stats.licencas, icon: <ScrollText size={20} />, path: "/admin/licencas" },
    { key: "permissoes", title: "Permissões", value: "—", icon: <ShieldCheck size={20} />, path: "/admin/permissoes" },
  ];

  return (
    <Spin spinning={loading}>
      <div className={styles.page}>
        <h1 className={styles.title}>Painel iEscola</h1>
        <Row gutter={[16, 16]}>
          {cards.map((c) => (
            <Col xs={24} sm={12} lg={6} key={c.key}>
              <Card hoverable onClick={() => navigate(c.path)} style={{ borderColor: token.colorBorderSecondary }}>
                <div className={styles.cardHead}>
                  {c.icon}
                  <span>{c.title}</span>
                </div>
                <Statistic value={c.value} />
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </Spin>
  );
};
