export function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);

  let status = err.status || 500;
  let mensagem = err.message;

  if (err.code === "LIMIT_FILE_SIZE") {
    status = 413;
    mensagem = "A imagem deve ter no máximo 5 MB.";
  }

  res.status(status).json({
    mensagem: status === 500 ? "Erro interno do servidor." : mensagem,
  });
}
