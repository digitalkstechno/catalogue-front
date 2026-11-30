import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import { SUPER_ADMIN_SECTIONS } from '@/lib/superAdminConfig';

const DEDICATED_SECTIONS = new Set(['overview', 'clients', 'client-detail', 'sub-users', 'subscriptions', 'subscription-Plan', 'payments-invoices', 'staff-roles', 'reports', 'support', 'usage-limits','notifications','settings','audit-logs',]);

export function generateStaticParams() {
  return SUPER_ADMIN_SECTIONS.filter((sec) => !DEDICATED_SECTIONS.has(sec.slug)).map((sec) => ({
    section: sec.slug,
  }));
}

export default async function SuperAdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const current = SUPER_ADMIN_SECTIONS.find((s) => s.slug === section);

  if (!current) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader title={current.label} description={current.description} />

      <div className="bg-white border border-[#E2E1EC] rounded-xl p-6 shadow-xs">
        <p className="text-sm font-semibold text-[#100E26]">
          {current.label}
        </p>
        <p className="text-xs text-[#5A586E] mt-1">
          {current.description}
        </p>
      </div>
    </div>
  );
}
