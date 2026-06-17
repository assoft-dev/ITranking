import React from "react";
import { Modal, theme } from "antd";

import styles from "./modals.module.css";

interface CustomModalProps {
  open: boolean;
  title: React.ReactNode;
  onCancel: () => void;
  onOk?: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode | null;
  width?: number;
}

export const Modals: React.FC<CustomModalProps> = ({
  open,
  title,
  onCancel,
  onOk,
  children,
  footer,
  width = 800,
}) => {
  const { token } = theme.useToken();
  return (
    <Modal
      width={width}
      className={styles.modals}
      title={title}
      open={open}
      centered
      onCancel={onCancel}
      onOk={onOk}
      okText="Cadastrar"
      cancelText="Cancelar"
      footer={footer}
      styles={{
        header: {
          background: token.colorFillAlter,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        },
      }}
      destroyOnHidden
    >
      <div
        style={{
          padding: 18,
        }}
      >
        {children}
      </div>
    </Modal>
  );
};
