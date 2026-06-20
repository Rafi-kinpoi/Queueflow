import {
  addMenuItemAction,
  editMenuItemAction,
  setMenuItemAvailabilityAction,
} from "@/app/staff/actions";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffIntegrationBanner } from "@/components/staff/StaffIntegrationBanner";
import { getStaffBranchContext, getStaffMenuItems } from "@/lib/restaurants";

export const metadata = {
  title: "Staff Menu | QueueFlow",
};

export const dynamic = "force-dynamic";

type StaffMenuPageProps = {
  searchParams: Promise<{
    branchId?: string;
  }>;
};

export default async function StaffMenuPage({ searchParams }: StaffMenuPageProps) {
  const { branchId } = await searchParams;
  const branchContext = await getStaffBranchContext(branchId);
  const items = await getStaffMenuItems(branchContext.selectedBranchId);
  const firstMenuId = items[0]?.menuId ?? "";

  return (
    <StaffShell branchContext={branchContext}>
      <section className="pb-8">
        <Badge>Menu management</Badge>
        <h1 className="mt-5 text-4xl font-bold text-cream">Menu items</h1>
      </section>
      <StaffIntegrationBanner branchContext={branchContext} focus="menu" />

      <section className="grid gap-5 pb-10 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="h-fit">
          <h2 className="text-2xl font-bold text-cream">Add menu item</h2>
          <form action={addMenuItemAction} className="mt-5 space-y-4">
            <input name="branchId" type="hidden" value={branchContext.selectedBranchId} />
            <input name="menuId" type="hidden" value={firstMenuId} />
            <Field label="Name">
              <input className={inputClassName} name="name" required />
            </Field>
            <Field label="Description">
              <textarea className={`${inputClassName} min-h-24 resize-none`} name="description" required />
            </Field>
            <Field label="Price">
              <input className={inputClassName} min="0" name="price" step="0.01" type="number" required />
            </Field>
            <label className="flex items-center gap-3 text-sm font-semibold text-stone-300">
              <input className="h-4 w-4 accent-orange-500" name="isPopular" type="checkbox" />
              Popular item
            </label>
            <Button className="w-full">Add item</Button>
          </form>
        </Card>

        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-stone-400">{item.branchName}</p>
                  <h2 className="mt-1 text-2xl font-bold text-cream">{item.name}</h2>
                </div>
                <Badge tone={item.isAvailable ? "live" : "default"}>
                  {item.isAvailable ? "Available" : "Unavailable"}
                </Badge>
              </div>

              <form action={editMenuItemAction} className="grid gap-3 lg:grid-cols-[1fr_1fr_8rem_auto]">
                <input name="branchId" type="hidden" value={branchContext.selectedBranchId} />
                <input name="itemId" type="hidden" value={item.id} />
                <input className={inputClassName} defaultValue={item.name} name="name" />
                <input className={inputClassName} defaultValue={item.description} name="description" />
                <input
                  className={inputClassName}
                  defaultValue={(item.priceCents / 100).toFixed(2)}
                  min="0"
                  name="price"
                  step="0.01"
                  type="number"
                />
                <div className="flex gap-2">
                  <label className="flex items-center gap-2 rounded-lg border border-white/10 px-3 text-sm text-stone-300">
                    <input
                      className="h-4 w-4 accent-orange-500"
                      defaultChecked={item.isPopular}
                      name="isPopular"
                      type="checkbox"
                    />
                    Popular
                  </label>
                  <Button size="sm">Save</Button>
                </div>
              </form>

              <form action={setMenuItemAvailabilityAction} className="mt-3">
                <input name="branchId" type="hidden" value={branchContext.selectedBranchId} />
                <input name="itemId" type="hidden" value={item.id} />
                <input
                  name="isAvailable"
                  type="hidden"
                  value={item.isAvailable ? "false" : "true"}
                />
                <Button size="sm" variant="secondary">
                  Mark {item.isAvailable ? "unavailable" : "available"}
                </Button>
              </form>
            </Card>
          ))}
        </div>
      </section>
    </StaffShell>
  );
}

const inputClassName =
  "w-full rounded-lg border border-white/10 bg-stone-950/55 px-4 py-3 text-cream outline-none transition placeholder:text-stone-500 focus:border-orange-300 focus:ring-2 focus:ring-orange-300/25";

function Field({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-stone-300">{label}</span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}
