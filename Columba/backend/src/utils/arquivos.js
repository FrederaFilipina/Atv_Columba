import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export async function removerArquivoPublico(caminhoPublico) {
  if (!caminhoPublico || !caminhoPublico.startsWith("/uploads/")) return;
  const relativo = caminhoPublico.slice("/uploads/".length);
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
  const caminho = path.resolve(raiz, relativo);
  if (!caminho.startsWith(raiz + path.sep)) return;
  try {
    await fs.unlink(caminho);
  } catch (erro) {
    if (erro.code !== "ENOENT") throw erro;
  }
}
