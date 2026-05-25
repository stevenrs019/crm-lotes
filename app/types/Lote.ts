export type Lote = {
    id: number;
    numero: string;
    bloque: string;
    proyecto: string;
    poligono: string;
    estado: "DISPONIBLE" | "RESERVADO" | "VENDIDO";
    precioUSD: number | null;
    areaM2: number | null;
  };