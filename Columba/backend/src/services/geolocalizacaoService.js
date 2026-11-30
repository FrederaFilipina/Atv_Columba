const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

export async function obterCoordenadas(endereco) {
  const partes = [
    endereco.rua && `${endereco.rua}${endereco.numero ? `, ${endereco.numero}` : ""}`,
    endereco.bairro, endereco.cidade, endereco.estado, endereco.cep, endereco.pais || "Brasil"
  ].filter(Boolean);
  if (partes.length < 3) throw new Error("Informe um endereço completo para localizar o usuário.");

  const url = new URL(NOMINATIM_URL);
  url.searchParams.set("q", partes.join(", "));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("addressdetails", "1");

  const response = await fetch(url, {
    headers: { "User-Agent": process.env.GEOCODING_USER_AGENT || "ColumbaApp/1.0 (contato: administrador do sistema)" }
  });
  if (!response.ok) throw new Error("Não foi possível consultar o serviço de geolocalização.");
  const dados = await response.json();
  if (!dados.length) throw new Error("Endereço não localizado. Confira os dados informados.");

  return { latitude: Number(dados[0].lat), longitude: Number(dados[0].lon) };
}

export function calcularDistanciaKm(origem, destino) {
  const rad = valor => valor * Math.PI / 180;
  const lat1 = Number(origem.latitude), lon1 = Number(origem.longitude);
  const lat2 = Number(destino.latitude), lon2 = Number(destino.longitude);
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) {
    throw new Error("Coordenadas inválidas para calcular a distância.");
  }
  const raioTerraKm = 6371.0088;
  const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * raioTerraKm * Math.asin(Math.sqrt(a));
}
