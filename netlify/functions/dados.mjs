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

  if (req.method === "POST") {
    try {
      const body = await req.json();
      const temp = body.t ?? body.temperatura ?? null;
      const umid = body.h ?? body.umidade ?? null;

      const leitura = {
        t: typeof temp === "number" ? temp : parseFloat(temp),
        h: typeof umid === "number" ? umid : parseFloat(umid),
        atualizadoEm: new Date().toISOString(),
      };

      if (isNaN(leitura.t)) leitura.t = null;
      if (isNaN(leitura.h)) leitura.h = null;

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

  if (req.method === "GET") {
    const leitura = await store.get("ultima_leitura", { type: "json" });
    return new Response(
      JSON.stringify(leitura ?? { t: null, h: null, atualizadoEm: null }),
      { status: 200, headers }
    );
  }

  return new Response("Método não permitido", { status: 405, headers });
};
