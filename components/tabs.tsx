import Link from "next/link";

const TABS = [
  { href: "/", label: "Say it better" },
  { href: "/speak", label: "Speak" },
  { href: "/phrases", label: "Phrases" },
];

export function Tabs({ current }: { current: string }) {
  return (
    <nav className="tabs" aria-label="Main">
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={tab.href === current ? "page" : undefined}>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
