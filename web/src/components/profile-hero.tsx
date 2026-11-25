import { initialsOf } from "@/lib/utils";

/*
 * .profile-card from the detail pages: 70px navy gradient band (.profile-top), the 62px initials
 * tile (.summary-avatar) overlapping it, 20px name with the status badge, grey .client-meta line,
 * and the action buttons on the right (.profile-actions, col-lg-5).
 */
export function ProfileHero({
  name, status, meta = [], actions,
}: { name: string; status?: React.ReactNode; meta?: React.ReactNode[]; actions?: React.ReactNode }) {
  return (
    <div className="mb-[10px] rounded-[6px] bg-white shadow-card">
      <div className="h-[70px] rounded-[6px] bg-[linear-gradient(120deg,#202654,#404983)]" />
      <div className="relative px-5 pb-[18px]">
        <div className="grid grid-cols-1 gap-x-[15px] lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="-mt-[38px] flex size-[62px] items-center justify-center rounded-[14px] bg-[#e9f2ff] text-[21px] font-bold text-primary">{initialsOf(name)}</div>
            <div className="-mt-[15px] ml-20">
              <h4 className="mb-2 flex flex-wrap items-center gap-2 text-[20px] font-semibold leading-[1.2] text-primary">{name}{status}</h4>
              {meta.length > 0 && (
                <div className="mt-1 flex flex-wrap text-xs text-[#8991a5] [&_i]:mr-1">
                  {meta.map((m, i) => <span key={i} className="mr-4">{m}</span>)}
                </div>
              )}
            </div>
          </div>
          {actions && <div className="mt-[15px] flex flex-wrap items-start gap-1 lg:col-span-5 lg:justify-end">{actions}</div>}
        </div>
      </div>
    </div>
  );
}
