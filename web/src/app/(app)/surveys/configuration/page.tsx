import { surveys } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Survey Configuration": opens the most recently updated record */
export default function Page() {
  return redirectToLatest("surveys", surveys, (id) => `/surveys/${id}/edit`, "/surveys");
}
