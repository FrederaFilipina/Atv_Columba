import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const raizUploads = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
const destinos = {
  usuario: path.join(raizUploads, "usuarios"),
  ave: path.join(raizUploads, "aves"),
};

for (const destino of Object.values(destinos)) {
  fs.mkdirSync(destino, { recursive: true });
}

function criarUpload(tipo) {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destinos[tipo]),
    filename: (_req, file, cb) => {
      const extensoesPorTipo = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
        "image/gif": ".gif",
      };
      const extensao = extensoesPorTipo[file.mimetype];
      cb(null, `${tipo}-${Date.now()}-${randomUUID()}${extensao}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const permitidos = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!permitidos.includes(file.mimetype)) {
        return cb(Object.assign(new Error("Envie uma imagem JPG, PNG, WEBP ou GIF."), { status: 400 }));
      }
      cb(null, true);
    },
  });
}

export const uploadFotoUsuario = criarUpload("usuario");
export const uploadImagemAve = criarUpload("ave");
