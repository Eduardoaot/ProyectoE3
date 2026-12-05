import { Info } from 'lucide-react';

export function DemoBanner() {
  return (
    <div
      role="note"
      className="sticky top-16 z-30 border-y border-orange/40 bg-[#1f1006]/95 backdrop-blur"
    >
      <p className="container-x flex items-center gap-2 py-2.5 text-xs font-medium text-orange-light sm:text-sm">
        <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
        Demo store for an academic project. No real charges are made and no product will be shipped.
      </p>
    </div>
  );
}
