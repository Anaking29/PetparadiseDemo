import type { Metadata } from "next";
import { AccountView } from "@/components/account/AccountView";
import { Breadcrumbs } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Mi cuenta" };

export default function CuentaPage() {
  return (
    <section className="container-page pt-6">
      <Breadcrumbs items={[{ label: "Mi cuenta" }]} />
      <h1 className="mb-6 mt-4 text-3xl font-semibold sm:text-4xl">Mi cuenta</h1>
      <AccountView />
    </section>
  );
}
