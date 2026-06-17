import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MailOutlined, LockOutlined } from "@ant-design/icons";
import { Form, Input, Button, message } from "antd";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

import {
  loginUsuario,
  type LoginUsuarioCredentials,
} from "@IAdmin/servicos/usuariosService";
import {
  getUserPayloadFromStorage,
  isJwtExpired,
  isUserMasterFromStorage,
} from "@core/userServices";
import { getToken, hydrateAuthSession } from "@core/api";
import { useAuth } from "@core/context/AuthContext";

import logotipo from "../../../../assets/Logo.png";
import styles from "../estilos/loginPage.module.css";

const cardMotion = {
  initial: { opacity: 0, y: 24, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
};

/**
 * Login dedicado à área administrativa (`/admin`).
 * Após sucesso, só utilizadores com `userMaster` no JWT acedem a `/admin`.
 */
export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { reloadUser } = useAuth();
  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      let token = getToken();
      if (!token) {
        await hydrateAuthSession();
        token = getToken();
      }
      if (token && !isJwtExpired(token) && isUserMasterFromStorage()) {
        navigate("/admin", { replace: true });
      }
    })();
  }, [navigate]);

  const onFinish = async (values: LoginUsuarioCredentials) => {
    setLoading(true);
    const start = Date.now();
    try {
      const res = await loginUsuario({
        email: values.email,
        senha: values.senha,
      });

      const elapsed = Date.now() - start;
      const minTime = 500;
      if (elapsed < minTime) {
        await new Promise((r) => setTimeout(r, minTime - elapsed));
      }

      if (res.success && res.data?.token) {
        await reloadUser();
        const master = Boolean(getUserPayloadFromStorage()?.userMaster);
        if (master) {
          await messageApi.success("Sessão de administrador iniciada.", 1.2);
          navigate("/admin", { replace: true });
        } else {
          await messageApi.warning(
            "Esta área é reservada a utilizadores master. A redirecionar para o painel principal.",
            2.5,
          );
          navigate("/dashboard", { replace: true });
        }
      } else {
        messageApi.error(res.message ?? "Credenciais inválidas.");
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
            ?.data?.message
          : "Erro ao ligar ao servidor. Verifique as credenciais.";
      messageApi.error(msg ?? "Erro ao iniciar sessão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.mesh} aria-hidden />
      <div className={styles.grid} aria-hidden />
      <div className={`${styles.orb} ${styles.orb1}`} aria-hidden />
      <div className={`${styles.orb} ${styles.orb2}`} aria-hidden />

      <div className={styles.wrap}>
        {contextHolder}
        <motion.div
          className={styles.card}
          initial={cardMotion.initial}
          animate={cardMotion.animate}
          transition={cardMotion.transition}
        >
          <div className={styles.badgeRow}>
            <span className={styles.badgeIcon} aria-hidden>
              <ShieldCheck size={22} strokeWidth={2} />
            </span>
          </div>

          <div className={styles.logoWrap}>
            <img src={logotipo} className={styles.logo} alt="iSoft Comercial" />
          </div>

          <h1 className={styles.title}>Consola de administração</h1>
          <p className={styles.subtitle}>
            Inicie sessão com a sua conta autorizada. Acesso{" "}
            <span className={styles.accent}>restrito a master</span>.
          </p>

          <Form<LoginUsuarioCredentials>
            className={styles.form}
            name="admin-login"
            layout="vertical"
            requiredMark={false}
            onFinish={onFinish}
          >
            <Form.Item
              label={<span className={styles.label}>Email</span>}
              name="email"
              rules={[
                { required: true, message: "Indique o email." },
                { type: "email", message: "Email inválido." },
              ]}
            >
              <Input
                size="large"
                prefix={<MailOutlined className={styles.icon} />}
                className={styles.input}
                placeholder="nome@empresa.com"
                autoComplete="email"
              />
            </Form.Item>

            <Form.Item
              label={<span className={styles.label}>Palavra-passe</span>}
              name="senha"
              rules={[{ required: true, message: "Indique a palavra-passe." }]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined className={styles.icon} />}
                className={styles.input}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </Form.Item>

            <Form.Item style={{ marginTop: "0.25rem" }}>
              <Button
                className={styles.submit}
                loading={loading}
                type="primary"
                htmlType="submit"
                block
                size="large"
              >
                Entrar na consola
              </Button>
            </Form.Item>
          </Form>

          <footer className={styles.footer}>
            <p className={styles.footerHint}>
              Ligação encriptada · sessão segura
            </p>
          </footer>
        </motion.div>
      </div>
    </div>
  );
};
