import type { ReactNode } from 'react';

export type UserRoleCode = 'ADMIN' | 'EMPLOYEE' | 'CLIENT';

export interface SidebarNavItem {
  label: string;
  to: string;
  icon: ReactNode;
  badge?: string;
  end?: boolean;
}
