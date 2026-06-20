import { toggleDemoModeAction } from "@/app/demo-mode/actions";

type DemoModeToggleProps = {
  enabled: boolean;
};

export function DemoModeToggle({ enabled }: DemoModeToggleProps) {
  return (
    <form action={toggleDemoModeAction}>
      <input name="demoMode" type="hidden" value={enabled ? "off" : "on"} />
      <button
        aria-pressed={enabled}
        className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-bold uppercase tracking-[0.14em] transition ${
          enabled
            ? "border-orange-300/60 bg-orange-500/20 text-orange-100 shadow-glow"
            : "border-white/10 bg-white/[0.04] text-stone-300 hover:border-orange-400/40 hover:text-orange-200"
        }`}
        type="submit"
      >
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            enabled ? "bg-orange-300" : "bg-stone-500"
          }`}
        />
        Demo {enabled ? "On" : "Off"}
      </button>
    </form>
  );
}
