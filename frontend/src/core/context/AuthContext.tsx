import { createContext, useContext, useEffect, useState } from "react";
import {
  getUser,
  getUserPayloadFromStorage,
} from "@core/userServices";
import { hydrateAuthSession } from "@core/api";
import type { JwtPayload } from "@IAdmin/modelos/JwtPayload";

interface AuthContextType {
  user: JwtPayload | null;
  setUser: (user: JwtPayload | null) => void;
  reloadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: any) => {
  const [user, setUser] = useState<JwtPayload | null>(() =>
    getUserPayloadFromStorage(),
  );

  const loadUser = async () => {
    const response = await getUser();
    if (response.success && response.data) {
      setUser(response.data);
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    (async () => {
      await hydrateAuthSession();
      await loadUser();
    })();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        reloadUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth deve ser usado dentro do AuthProvider");
  return context;
};
