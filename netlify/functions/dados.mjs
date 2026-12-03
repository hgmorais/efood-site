import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("efood-sensores");

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Content-Type": "application/json",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  // Recebe a temperatura enviada pelo ESP32 (POST)
  if (req.method === "POST") {
    try {
      const body = await req.json();
      const temp = body.t ?? body.temperatura ?? null;

      const leitura = {
        t: typeof temp === "number" ? temp : parseFloat(temp),
        atualizadoEm: new Date().toISOString(),
      };

      if (isNaN(leitura.t)) {
        return new Response(
          JSON.stringify({ erro: "Valor de temperatura inválido" }),
          { status: 400, headers }
        );
      }

      await store.setJSON("ultima_leitura", leitura);

      return new Response(
        JSON.stringify({ status: "ok", recebido: leitura }),
        { status: 200, headers }
      );
    } catch (erro) {
      return new Response(
        JSON.stringify({ erro: "JSON inválido", detalhe: erro.message }),
        { status: 400, headers }
      );
    }
  }

  // Entrega a última temperatura para o site (GET)
  if (req.method === "GET") {
    const leitura = await store.get("ultima_leitura", { type: "json" });
    return new Response(
      JSON.stringify(leitura ?? { t: null, atualizadoEm: null }),
      { status: 200, headers }
    );
  }

  return new Response("Método não permitido", { status: 405, headers });
};