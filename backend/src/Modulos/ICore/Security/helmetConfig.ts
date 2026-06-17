import helmet from "helmet";

/** Headers de segurança para a API JSON (CSP restritiva). */
export const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  /** Permite `<img src="http://localhost:3000/uploads/...">` a partir do Vite (outra origem). */
  crossOriginResourcePolicy: { policy: "cross-origin" },
});
