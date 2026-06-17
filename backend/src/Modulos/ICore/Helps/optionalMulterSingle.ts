import type { NextFunction, Request, Response } from "express";
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

/**
 * Só aplica `multer.single` quando `Content-Type` é `multipart/form-data`.
 * Pedidos `application/json` passam direto (compatível com `express.json()`).
 */
export function optionalMulterSingle(fieldName: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ct = req.headers["content-type"] ?? "";
    if (ct.includes("multipart/form-data")) {
      upload.single(fieldName)(req, res, next);
      return;
    }
    next();
  };
}
