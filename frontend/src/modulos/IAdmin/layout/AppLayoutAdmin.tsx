import React, { useMemo } from "react";
import { useNavigate, useLocation, Outlet, NavLink } from "react-router-dom";
import {
  Building2,
  Store,
  UsersRound,
  UserCog,
  Shield,
  ScrollText,
} from "lucide-react";
import { Layout, Menu, theme, Typography, Drawer, Button, type MenuProps } from "antd";
import { HomeOutlined, MenuFoldOutlined, MenuUnfoldOutlined, MenuOutlined } from "@ant-design/icons";

import { useSidebar } from "@core/context/SidebarContext";
import { ThemeToggleButton } from "@core/componentes/ThemeToggleButton";
import { useAuth } from "@core/context/AuthContext";
import { logout as logoutUser } from "@core/authService";
import Logo from "../../../assets/Logo.png";
import styles from "./appLayout.module.css";

const { Header, Sider, Content, Footer } = Layout;
const { Text } = Typography;

const ROUTE_KEYS = {
  dashboard: "/admin",
  usuarios: "/admin/usuarios",
  grupos: "/admin/grupos",
  permissoes: "/admin/permissoes",
  "empresa-clientes": "/admin/empresa-clientes",
  licencas: "/admin/licencas",
} as const;

export const AppLayoutAdmin: React.FC = () => {
  const { isExpanded, toggleSidebar, isMobile, isMobileOpen, toggleMobileSidebar } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { token } = theme.useToken();

  const selectedKey = useMemo(() => {
    const path = location.pathname;
    if (path.startsWith("/admin/usuarios")) return "usuarios";
    if (path.startsWith("/admin/grupos")) return "grupos";
    if (path.startsWith("/admin/permissoes")) return "permissoes";
    if (path.startsWith("/admin/empresa-clientes")) return "empresa-clientes";
    if (path.startsWith("/admin/licencas")) return "licencas";
    return "dashboard";
  }, [location.pathname]);

  const menuItems = useMemo<MenuProps["items"]>(
    () => [
      { key: "dashboard", icon: <HomeOutlined />, label: "Painel" },
      { type: "group", label: isExpanded ? "Administração" : " ", children: [
        { key: "usuarios", icon: <UsersRound size={16} />, label: "Utilizadores" },
        { key: "grupos", icon: <UserCog size={16} />, label: "Grupos" },
        { key: "permissoes", icon: <Shield size={16} />, label: "Permissões" },
        { key: "empresa-clientes", icon: <Store size={16} />, label: "Empresas" },
        { key: "licencas", icon: <ScrollText size={16} />, label: "Licenças" },
      ]},
    ],
    [isExpanded],
  );

  const onMenuClick: MenuProps["onClick"] = ({ key }) => {
    const route = ROUTE_KEYS[key as keyof typeof ROUTE_KEYS];
    if (route) navigate(route);
    if (isMobile) toggleMobileSidebar();
  };

  const siderContent = (
    <>
      <div className={styles.logoWrap}>
        <img src={Logo} alt="iEscola" className={styles.logo} />
        {isExpanded && <Text strong>iEscola Admin</Text>}
      </div>
      <Menu
        theme="light"
        mode="inline"
        selectedKeys={[selectedKey]}
        items={menuItems}
        onClick={onMenuClick}
      />
    </>
  );

  return (
    <Layout className={styles.root}>
      {!isMobile && (
        <Sider collapsible collapsed={!isExpanded} onCollapse={toggleSidebar} width={240} className={styles.sider}>
          {siderContent}
        </Sider>
      )}
      <Layout>
        <Header className={styles.header} style={{ background: token.colorBgContainer }}>
          {isMobile && (
            <Button type="text" icon={<MenuOutlined />} onClick={toggleMobileSidebar} />
          )}
          {!isMobile && (
            <Button type="text" icon={isExpanded ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />} onClick={toggleSidebar} />
          )}
          <div className={styles.headerRight}>
            <ThemeToggleButton />
            <NavLink to="/admin" className={styles.userLink}>{user?.Email ?? "Admin"}</NavLink>
            <Button type="link" onClick={() => { void logoutUser().then(() => navigate("/admin/login")); }}>Sair</Button>
          </div>
        </Header>
        <Content className={styles.content}>
          <Outlet />
        </Content>
        <Footer className={styles.footer}>iEscola © {new Date().getFullYear()}</Footer>
      </Layout>
      {isMobile && (
        <Drawer open={isMobileOpen} onClose={toggleMobileSidebar} placement="left" width={260}>
          {siderContent}
        </Drawer>
      )}
    </Layout>
  );
};
