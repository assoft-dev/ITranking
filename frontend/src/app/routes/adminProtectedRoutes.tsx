import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { getToken, hydrateAuthSession, removeToken } from "@core/api";
import { isJwtExpired, isUserMasterFromStorage } from "@core/userServices";

export function AdminMasterRoute() {
  const [checking, setChecking] = useState(() => !getToken());
  const [authenticated, setAuthenticated] = useState(() => {
    const token = getToken();
    return !!token && !isJwtExpired(token) && isUserMasterFromStorage();
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let token = getToken();
      if (!token || isJwtExpired(token)) {
        const restored = await hydrateAuthSession();
        if (cancelled) return;
        token = getToken();
        if (!restored || !token || isJwtExpired(token)) {
          removeToken();
          setAuthenticated(false);
          setChecking(false);
          return;
        }
      }
      if (!cancelled) {
        setAuthenticated(!!token && !isJwtExpired(token) && isUserMasterFromStorage());
        setChecking(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (checking) return null;
  if (!authenticated) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}
