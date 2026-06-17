import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

import { AuthProvider } from "@core/context/AuthContext";
import { ThemeProvider } from "@core/context/ThemeContext";
import { SidebarProvider } from "@core/context/SidebarContext";
import { RealtimeRefresh } from "@core/componentes/RealtimeRefresh";

import { LoginPage } from "@IAdmin/paginas/entrar/LoginPage";
import { HomeAppAdmin } from "@IAdmin/paginas/dashboard/home";
import { UsuariosPage } from "@IAdmin/paginas/usuarios/UsuariosPage";
import { GruposPage } from "@IAdmin/paginas/grupos/GruposPage";
import { Permissoes } from "@IAdmin/paginas/permissoes/PermissoesPage";
import { EmpresaClientesPage } from "@IAdmin/paginas/empresa/EmpresaClientesPage";
import { LicencasPage } from "@IAdmin/paginas/licencas/LicencasPage";
import { AppLayoutAdmin } from "@IAdmin/layout/AppLayoutAdmin";
import { AdminMasterRoute } from "./adminProtectedRoutes";

import "../../assets/styles/globals.css";
import "../../assets/styles/variables.css";

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <ThemeProvider>
          <SidebarProvider>
            <Router>
              <RealtimeRefresh />
              <Routes>
                <Route path="/admin/login" element={<LoginPage />} />
                <Route element={<AdminMasterRoute />}>
                  <Route path="/admin" element={<AppLayoutAdmin />}>
                    <Route index element={<HomeAppAdmin />} />
                    <Route path="usuarios" element={<UsuariosPage />} />
                    <Route path="grupos" element={<GruposPage />} />
                    <Route path="permissoes" element={<Permissoes />} />
                    <Route path="empresa-clientes" element={<EmpresaClientesPage />} />
                    <Route path="licencas" element={<LicencasPage />} />
                  </Route>
                </Route>
                <Route path="*" element={<LoginPage />} />
              </Routes>
            </Router>
          </SidebarProvider>
        </ThemeProvider>
      </AuthProvider>
    </HelmetProvider>
  );
}
