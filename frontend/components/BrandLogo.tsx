import Image from "next/image";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Image src="/favicon.svg" alt="Apex School OS logo" width={44} height={44} priority />
      {!compact ? (
        <div>
          <p className="text-sm text-[var(--muted)]">Apex School</p>
          <h1 className="text-xl font-bold">Command OS</h1>
        </div>
      ) : null}
    </div>
  );
}
