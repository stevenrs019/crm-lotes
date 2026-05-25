import Tour360Client from "./Tour360Client";
import type { Lote } from "../types/Lote";

async function getLotes(): Promise<Lote[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL no está configurada");
  }

  const res = await fetch(`${apiUrl}/api/public/lotes`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("No se pudieron cargar los lotes desde el backend");
  }

  return res.json();
}

export default async function Tour360Page() {
  const lotes = await getLotes();
  return <Tour360Client lotes={lotes} />;
}