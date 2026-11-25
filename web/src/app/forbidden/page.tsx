import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export default function Forbidden() {
  return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <Icon name="fas fa-shield-alt" className="block text-[40px] text-danger" />
        <h1 className="mt-3 text-lg font-semibold">You don&apos;t have access to this page</h1>
        <p className="mt-1 text-[13px] text-muted">Ask an administrator to update your role.</p>
        <Link href="/dashboard" className="mt-4 inline-block text-primary hover:underline">Back to dashboard</Link>
      </div>
    </div>
  );
}
