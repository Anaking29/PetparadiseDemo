import type { Metadata } from "next";
import { AccountView } from "@/components/account/AccountView";
import { ShopComingSoon } from "@/components/layout/ShopComingSoon";
import { Breadcrumbs } from "@/components/ui/Section";
import { getStore } from "@/lib/catalog";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function CuentaPage() {
  const store = await getStore();
  return (
    <section className="container-page pt-6">
      <Breadcrumbs items={[{ label: "Mi cuenta" }]} />
      {store.onlineShop ? (
        <>
          <h1 className="mb-6 mt-4 text-3xl font-semibold sm:text-4xl">Mi cuenta</h1>
          <AccountView />
        </>
      ) : (
        <ShopComingSoon title="Próximamente vas a poder crear tu cuenta" />
      )}
    </section>
  );
}
