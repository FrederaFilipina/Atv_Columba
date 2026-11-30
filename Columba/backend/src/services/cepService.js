const VIACEP_URL = "https://viacep.com.br/ws";

export async function consultarCep(cepInformado) {
  const cep = String(cepInformado || "").replace(/\D/g, "");
  if (!/^\d{8}$/.test(cep)) {
    throw Object.assign(new Error("Informe um CEP com 8 números."), { status: 400 });
  }
  const resposta = await fetch(`${VIACEP_URL}/${cep}/json/`);
  if (!resposta.ok) {
    throw Object.assign(new Error("Não foi possível consultar o ViaCEP."), { status: 502 });
  }
  const dados = await resposta.json();
  if (dados.erro) throw Object.assign(new Error("CEP não encontrado."), { status: 404 });
  return {
    cep: dados.cep,
    rua: dados.logradouro || "",
    bairro: dados.bairro || "",
    cidade: dados.localidade || "",
    estado: String(dados.uf || "").toUpperCase(),
    pais: "Brasil",
  };
}
