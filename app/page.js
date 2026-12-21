import HomeClient from "../components/HomeClient";
import { getMaisonCarouselItems, getRealisationCarouselItems } from "../lib/data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [houseItems, projectItems] = await Promise.all([
    getMaisonCarouselItems(),
    getRealisationCarouselItems(),
  ]);
  return <HomeClient houseItems={houseItems} projectItems={projectItems} />;
}
