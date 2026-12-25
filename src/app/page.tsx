import React from "react";
import { PortfolioClient } from "@/components/portfolio/PortfolioClient";
import { getPublicPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicPortfolioData();
  return <PortfolioClient data={data} />;
}
