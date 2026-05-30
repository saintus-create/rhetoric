import Link from 'next/link';

export function BibliographyCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-6 rounded-lg border bg-muted/50 p-4 text-sm">
      <div className="font-semibold mb-2">Bibliography</div>
      <div className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
        {children}
      </div>
    </div>
  );
}

export function SeeAlsoCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-6 rounded-lg border bg-muted/50 p-4">
      <div className="font-semibold mb-3">See Also</div>
      <ul className="space-y-2">
        {children}
      </ul>
    </div>
  );
}

export function SeeAlsoLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link 
        href={href} 
        className="text-blue-600 hover:text-blue-800 underline"
      >
        {children}
      </Link>
    </li>
  );
}
