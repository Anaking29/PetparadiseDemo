"use client";

import { ErrorMessage } from "@/components/layout/ErrorMessage";

/** Lo que se ve si falla una página. El encabezado y el pie siguen estando. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorMessage retry={retry} />;
}
