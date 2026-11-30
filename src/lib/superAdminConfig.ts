export interface SuperAdminSection {
  slug: string;
  label: string;
  path: string;
  description: string;
}

export const SUPER_ADMIN_SECTIONS: SuperAdminSection[] = [
  {
    slug: 'overview',
    label: 'Overview',
    path: '/super-admin/overview',
    description: 'Platform-wide KPIs, active clients, MRR, and system health summary.',
  },
  {
    slug: 'clients',
    label: 'Clients',
    path: '/super-admin/clients',
    description: 'Manage registered textile mills, wholesalers, and client accounts.',
  },
  {
    slug: 'sub-users',
    label: 'Sub-users',
    path: '/super-admin/sub-users',
    description: 'View and manage team members and sub-accounts under client organizations.',
  },
  {
    slug: 'subscription-Plan',
    label: 'Subscription Plan',
    path: '/super-admin/subscription-Plan',
    description: 'Manage subscription plans, tiers, renewals, and manual overrides.',
  },
  {
    slug: 'subscriptions',
    label: 'Subscription Management',
    path: '/super-admin/subscriptions',
    description: 'Track active subscriptions, trials, renewals, and plan upgrades.',
  },
  {
    slug: 'subscriptions-management',
    label: 'Subscriptions',
    path: '/super-admin/subscriptions-management',
    description: 'Track active subscriptions, trials, renewals, and plan upgrades.',
  },
  {
    slug: 'payments-invoices',
    label: 'Payments & Invoices',
    path: '/super-admin/payments-transaction',
    description: 'Monitor transactions, GST invoices, payouts, and failed charges.',
  },
  {
    slug: 'usage-limits',
    label: 'Usage & Limits',
    path: '/super-admin/usage-limits',
    description: 'Inspect storage, product count, catalogue, and inquiry quota usage.',
  },
  {
    slug: 'support',
    label: 'Support',
    path: '/super-admin/support',
    description: 'Handle client support tickets, onboarding help, and escalations.',
  },
  {
    slug: 'notifications',
    label: 'Notifications',
    path: '/super-admin/notifications',
    description: 'Send platform announcements, alerts, and broadcast notifications.',
  },
  {
    slug: 'reports',
    label: 'Reports',
    path: '/super-admin/reports',
    description: 'Analyze revenue growth, churn, adoption, and operational reports.',
  },
  {
    slug: 'staff-roles',
    label: 'Staff & Roles',
    path: '/super-admin/staff-roles',
    description: 'Manage internal super admin team members and role-based permissions.',
  },
  {
    slug: 'settings',
    label: 'Settings',
    path: '/super-admin/settings',
    description: 'Configure global platform defaults, integrations, and security rules.',
  },
  {
    slug: 'audit-logs',
    label: 'Audit Logs',
    path: '/super-admin/audit-logs',
    description: 'Review chronological admin actions, login events, and system changes.',
  },
];
