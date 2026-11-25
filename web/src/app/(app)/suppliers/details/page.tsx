import { suppliers } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Supplier Details": opens the most recently updated record */
export default function Page() {
  return redirectToLatest("suppliers", suppliers, (id) => `/suppliers/${id}`, "/suppliers");
}
