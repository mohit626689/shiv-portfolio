import PortfolioView from "@/components/PortfolioView";
import LenisProvider from "@/components/LenisProvider";

export default function Home() {
  return (
    <LenisProvider>
      <PortfolioView />
    </LenisProvider>
  );
}

