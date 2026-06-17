import { Button } from "antd";
import { SunOutlined, MoonFilled } from "@ant-design/icons";
import { useTheme } from "@core/hooks/useTheme";

export const ThemeToggleButton: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      onClick={toggleTheme}
      shape="circle"
      size="large"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        boxShadow: "none",
        background: "transparent",
      }}
    >
      {theme === "light" ? (
        <SunOutlined style={{ fontSize: 18 }} />
      ) : (
        <MoonFilled style={{ fontSize: 18 }} />
      )}
    </Button>
  );
};
