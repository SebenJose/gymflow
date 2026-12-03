import Link from 'next/link';
import type { ReactElement } from 'react';
import type { BreadcrumbItem } from '@/stores/breadcrumb-store';

type TrailItemProps = {
  item: BreadcrumbItem;
  isCurrent: boolean;
};

// Um nível da trilha: link para os níveis acima, texto para a página atual.
export function TrailItem({ item, isCurrent }: TrailItemProps): ReactElement {
  if (isCurrent) {
    return (
      <li aria-current="page" className="truncate text-foreground">
        {item.label}
      </li>
    );
  }
  return (
    <li className="truncate">
      {item.href === undefined ? (
        <span className="text-muted">{item.label}</span>
      ) : (
        <Link
          href={item.href}
          className="rounded text-muted transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          {item.label}
        </Link>
      )}
    </li>
  );
}
