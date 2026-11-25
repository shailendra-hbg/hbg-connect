import { clients } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Client Details": opens the most recently updated record */
export default function Page() {
  return redirectToLatest("clients", clients, (id) => `/clients/${id}`, "/clients");
}
