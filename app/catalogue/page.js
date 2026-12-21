import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import ProductCarousel from "../../components/ProductCarousel";
import { getMaisonCarouselItems } from "../../lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Catalogue des maisons - Africa Construction",
  description: "Découvrez les maisons à vendre à Lomé par Africa Construction.",
};

export default async function Catalogue() {
  const items = await getMaisonCarouselItems();
  return (
    <>
      <SiteHeader />
      <main>
        <ProductCarousel items={items} variant="house" id="catalogue" />
      </main>
      <SiteFooter />
    </>
  );
}
