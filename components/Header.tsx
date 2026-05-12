'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthButton } from '@/components/AuthButton';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/', label: 'Acasă' },
  { href: '/buget', label: 'Buget' },
  { href: '/salvate', label: 'Salvate' },
];

export function Header() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#0b0b0c]/85 px-4 pb-2 pt-4 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-lg font-black text-white">
            S
          </span>
          <span className="text-lg font-semibold tracking-tight">Sous</span>
        </Link>
        <AuthButton />
      </div>
      <nav className="no-scrollbar mt-4 flex gap-1 overflow-x-auto text-sm">
        {TABS.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn(
                'whitespace-nowrap rounded-full px-3 py-1.5 transition',
                active
                  ? 'bg-white/10 text-white'
                  : 'text-white/60 hover:bg-white/5 hover:text-white',
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
