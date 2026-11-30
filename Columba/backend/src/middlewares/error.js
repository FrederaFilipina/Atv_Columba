export function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  res.status(status).json({ mensagem: status === 500 ? "Erro interno do servidor." : err.message });
}
