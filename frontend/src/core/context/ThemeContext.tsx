import { createContext, useState, useEffect, type ReactNode } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import ptBR from "antd/locale/pt_BR";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

dayjs.locale("pt-br");

export type Theme = "light" | "dark";
type ThemeSource = "user" | "system";

interface ThemeContextProps {
  theme: Theme;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextProps | undefined>(
  undefined,
);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const getSystemTheme = (): Theme => {
    if (typeof window === "undefined" || !window.matchMedia) return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  };

  const getSavedTheme = (): Theme | null => {
    const saved = localStorage.getItem("app-theme");
    return saved === "dark" || saved === "light" ? saved : null;
  };

  const getSavedSource = (): ThemeSource | null => {
    const saved = localStorage.getItem("app-theme-source");
    return saved === "user" || saved === "system" ? saved : null;
  };

  // Carregar o tema no primeiro render:
  // - Se houver preferência guardada, respeitar
  // - Senão, seguir o sistema operativo
  const [theme, setTheme] = useState<Theme>(() => getSavedTheme() ?? getSystemTheme());
  const [themeSource, setThemeSource] = useState<ThemeSource>(() => getSavedSource() ?? (getSavedTheme() ? "user" : "system"));

  // Alterar o tema manualmente
  const toggleTheme = () => {
    setThemeSource("user");
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Guardar o tema no localStorage sempre que mudar
  useEffect(() => {
    localStorage.setItem("app-theme", theme);
    localStorage.setItem("app-theme-source", themeSource);
  }, [theme, themeSource]);

  // Seguir o tema do SO enquanto não houver override manual
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const onChange = () => {
      if (themeSource === "user") return;
      setTheme(media.matches ? "dark" : "light");
      setThemeSource("system");
    };

    // Aplicar imediatamente (caso o SO mude antes do mount completar)
    onChange();

    // API moderna
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    }

    // Fallback p/ browsers antigos (tipos TS não expõem addListener)
    const legacy = media as unknown as {
      addListener?: (listener: () => void) => void;
      removeListener?: (listener: () => void) => void;
    };
    legacy.addListener?.(onChange);
    return () => legacy.removeListener?.(onChange);
  }, [themeSource]);

  // Aplicar cor do body
  useEffect(() => {
    const body = document.body;
    const colors =
      theme === "light"
        ? {
            background: "#fff",
            text: "#000000",
          }
        : {
            background: "#141414",
            text: "#ffffff",
          };
    body.style.backgroundColor = colors.background;
    body.style.color = colors.text;
  }, [theme]);

  // Configuração do Ant Design
  const antdThemeConfig = {
    algorithm:
      theme === "light" ? antdTheme.defaultAlgorithm : antdTheme.darkAlgorithm,
    token:
      theme === "light"
        ? {
            colorPrimary: "#2747ee",
            colorError: "#b20020",
            colorBgContainer: "#F5F5F5",
            colorText: "#000000",
            colorBgLayout: "#fff",
            colorBorder: "#e5e7eb",
            colorWarning: "#faad14",
            iconSearch: "#8a8a8a",
            boxShadowTertiary: "0 4px 12px rgba(0, 0, 0, 0.03)",
            borderRadiusLG: 10,
            colorInfoBg: "#fafafa",
          }
        : {
            colorPrimary: "#2747ee",
            colorError: "#b20020",
            colorBgContainer: "#0f0e0e",
            colorText: "#ffffff",
            colorBgLayout: "#141414",
            colorBorder: "#4b5563",
            colorWarning: "#ffc53d",
            iconSearch: "#8a8a8a",
            boxShadowTertiary: " 0 4px 12px rgba(255, 255, 255, 0.03) inset",
            borderRadiusLG: 7,
            colorInfoBg: "#000",
          },
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <ConfigProvider theme={antdThemeConfig} locale={ptBR}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};

