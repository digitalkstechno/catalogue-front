'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  ChevronRight,
  Building2,
  Search,
  X,
  Bell,
  HelpCircle,
  ShieldCheck,
  LifeBuoy,
  BookOpenCheck,
  ArrowUpRight,
} from 'lucide-react';
import { CURRENT_SELLER } from '@/lib/sampleData';
import { SUPER_ADMIN_SECTIONS } from '@/lib/superAdminConfig';

interface HeaderProps {
  onToggleMobileSidebar: () => void;
}

interface SearchTarget {
  label: string;
  description: string;
  href: string;
  group: string;
}

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  href: string;
  unread: boolean;
}

const ROUTE_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  categories: 'Categories',
  products: 'Products Master',
  catalogue: 'Digital Catalogue',
  buyers: 'Buyers Directory',
  inquiries: 'Inquiries & RFQs',
  orders: 'Wholesale Orders',
  stock: 'Warehouse & Loom Stock',
  settings: 'Seller Settings',
};

const SETTINGS_SUB_TITLES: Record<string, string> = {
  'whatsapp-sharing': 'WhatsApp Sharing',
  'catalogue-templates': 'Catalogue Templates',
};

const SELLER_SEARCH_TARGETS: SearchTarget[] = [
  { label: 'Dashboard', description: 'Sales KPIs & order overview', href: '/dashboard', group: 'Seller Panel' },
  { label: 'Categories', description: 'Textile weaves & fabric groups', href: '/categories', group: 'Seller Panel' },
  { label: 'Products Master', description: 'All SKUs & wholesale pricing', href: '/products', group: 'Seller Panel' },
  { label: 'Digital Catalogue', description: 'Shareable wholesale lookbooks', href: '/catalogue', group: 'Seller Panel' },
  { label: 'Buyers Directory', description: 'Registered trade buyers', href: '/buyers', group: 'Seller Panel' },
  { label: 'Inquiries & RFQs', description: 'Incoming buyer rate inquiries', href: '/inquiries', group: 'Seller Panel' },
  { label: 'Wholesale Orders', description: 'Order fulfillment & dispatch', href: '/orders', group: 'Seller Panel' },
  { label: 'Warehouse & Loom Stock', description: 'Meterage & batch stock', href: '/stock', group: 'Seller Panel' },
  { label: 'Catalogue Templates', description: 'Storefront layout themes', href: '/settings/catalogue-templates', group: 'Settings' },
  { label: 'WhatsApp Sharing', description: 'Automated WhatsApp rules', href: '/settings/whatsapp-sharing', group: 'Settings' },
];

const SUPER_ADMIN_SEARCH_TARGETS: SearchTarget[] = [
  ...SUPER_ADMIN_SECTIONS.filter((s) => s.slug !== 'staff-roles').map((s) => ({
    label: s.label,
    description: s.description,
    href: s.path,
    group: 'Super Admin',
  })),
  {
    label: 'Staff Roles & Permissions',
    description: 'Create, edit, delete internal roles and module permissions',
    href: '/super-admin/staff-roles/roles',
    group: 'Staff & Roles',
  },
  {
    label: 'Staff Users',
    description: 'Manage internal super admin users, roles, and active status',
    href: '/super-admin/staff-roles/users',
    group: 'Staff & Roles',
  },
];

const INITIAL_SUPER_ADMIN_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'sa-n1',
    title: 'UPI Renewal Failed — Kashi Banarasi House',
    detail: 'SUB-2026-0143 entered 7-day grace period (₹1,769).',
    time: '12m ago',
    href: '/super-admin/payments-invoices',
    unread: true,
  },
  {
    id: 'sa-n2',
    title: 'Trial Expiring in 1 Day — Narmada Cotton Corp',
    detail: 'Growth Pro guided trial ends 29 Nov 2026.',
    time: '1h ago',
    href: '/super-admin/subscriptions',
    unread: true,
  },
  {
    id: 'sa-n3',
    title: 'Manual Plan Assigned — Surat Silk Emporium',
    detail: 'Assigned by Vikram Mehta (Payment: Pending).',
    time: '3h ago',
    href: '/super-admin/subscriptions',
    unread: false,
  },
];

const INITIAL_SELLER_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'sl-n1',
    title: 'New Wholesale Inquiry (#INQ-882)',
    detail: 'Mehta Textiles requested bulk quote for 1,200m Banarasi Brocade.',
    time: '18m ago',
    href: '/inquiries',
    unread: true,
  },
  {
    id: 'sl-n2',
    title: 'Low Stock Warning — Mulmul Cotton Voile',
    detail: 'Remaining loom stock dropped below reorder threshold.',
    time: '2h ago',
    href: '/stock',
    unread: true,
  },
  {
    id: 'sl-n3',
    title: 'Order #ORD-4410 Pending Confirmation',
    detail: 'Review dispatch batch & confirm buyer order.',
    time: '5h ago',
    href: '/orders',
    unread: false,
  },
];

export default function Header({ onToggleMobileSidebar }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'notifications' | 'help' | null>(null);

  const [superAdminNotifs, setSuperAdminNotifs] = useState(INITIAL_SUPER_ADMIN_NOTIFICATIONS);
  const [sellerNotifs, setSellerNotifs] = useState(INITIAL_SELLER_NOTIFICATIONS);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const rightControlsRef = useRef<HTMLDivElement>(null);

  // Derive breadcrumb path
  const [section = 'dashboard', subSection, nestedSection] = pathname.split('/').filter(Boolean);
  const isSuperAdmin = section === 'super-admin';
  const pageTitle = ROUTE_LABELS[section] || 'Overview';

  let parentCrumb: { href: string; label: string } | null = null;
  let currentLabel = pageTitle;

  if (isSuperAdmin) {
    const matchedSection = SUPER_ADMIN_SECTIONS.find(
      (s) => s.slug === (subSection || 'overview')
    );
    if (subSection === 'staff-roles' && nestedSection) {
      parentCrumb = { href: '/super-admin/staff-roles/roles', label: 'Staff & Roles' };
      currentLabel = nestedSection === 'users' ? 'Users' : 'Roles';
    } else {
      currentLabel = matchedSection?.label || 'Overview';
    }
  } else if (section === 'products' && subSection === 'create') {
    parentCrumb = { href: '/products', label: 'Products' };
    currentLabel = 'Add Product';
  } else if (section === 'settings' && subSection) {
    parentCrumb = { href: '/settings/catalogue-templates', label: 'Settings' };
    currentLabel = SETTINGS_SUB_TITLES[subSection] || 'Settings';
  }

  const activeNotifications = isSuperAdmin ? superAdminNotifs : sellerNotifs;
  const unreadCount = activeNotifications.filter((n) => n.unread).length;

  const searchTargets = useMemo(
    () => (isSuperAdmin ? SUPER_ADMIN_SEARCH_TARGETS : SELLER_SEARCH_TARGETS),
    [isSuperAdmin]
  );

  const filteredSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return searchTargets.slice(0, 5);
    return searchTargets
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, searchTargets]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target)
      ) {
        setIsSearchOpen(false);
      }
      if (
        rightControlsRef.current &&
        !rightControlsRef.current.contains(target)
      ) {
        setOpenMenu(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setOpenMenu(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleMarkAllRead = () => {
    if (isSuperAdmin) {
      setSuperAdminNotifs((prev) => prev.map((n) => ({ ...n, unread: false })));
    } else {
      setSellerNotifs((prev) => prev.map((n) => ({ ...n, unread: false })));
    }
  };

  const handleNotificationClick = (item: NotificationItem) => {
    if (isSuperAdmin) {
      setSuperAdminNotifs((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
      );
    } else {
      setSellerNotifs((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
      );
    }
    setOpenMenu(null);
    router.push(item.href);
  };

  const handleSearchNavigate = (href: string) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    router.push(href);
  };

  const profileName = isSuperAdmin ? 'Vikram Mehta' : CURRENT_SELLER.name;
  const profileSub = isSuperAdmin ? 'Super Admin · Platform Owner' : CURRENT_SELLER.email;

  return (
    <>
      <header className="h-16 px-4 sm:px-6 bg-white border-b border-[#E2E1EC] flex items-center justify-between gap-3 sticky top-0 z-30 shadow-[0_1px_2px_rgba(16,14,38,0.03)]">
        {/* Left: Sidebar toggle + Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="md:hidden btn-secondary !w-10 !px-0 shrink-0"
            aria-label="Open mobile navigation"
          >
            <Menu className="w-5 h-5 text-[#5A586E]" />
          </button>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs sm:text-sm font-medium min-w-0"
          >
            <Link
              href={isSuperAdmin ? '/super-admin/overview' : '/dashboard'}
              className="text-[#5A586E] hover:text-[#4E45D5] transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Building2 className="w-4 h-4 text-[#4E45D5]" />
              <span className="hidden lg:inline">
                {isSuperAdmin ? 'TexLoom Super Admin' : 'TexLoom Seller'}
              </span>
            </Link>

            <ChevronRight className="w-3.5 h-3.5 text-[#9493A8] shrink-0 hidden lg:block" />

            {parentCrumb && (
              <>
                <Link
                  href={parentCrumb.href}
                  className="text-[#5A586E] hover:text-[#4E45D5] transition-colors hidden sm:inline truncate"
                >
                  {parentCrumb.label}
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-[#9493A8] shrink-0 hidden sm:block" />
              </>
            )}

            <span className="text-[#100E26] font-bold truncate">
              {currentLabel}
            </span>
          </nav>
        </div>

        {/* Right: Global Top Bar (Search, Notifications, Help, Admin Profile) */}
        <div
          ref={rightControlsRef}
          className="flex items-center gap-2 sm:gap-2.5 shrink-0"
        >
          {/* 1. Global Search */}
          <div ref={searchContainerRef} className="relative hidden md:block">
            <div className="h-10 w-52 lg:w-64 px-3 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB] focus-within:bg-white focus-within:border-[#4E45D5] focus-within:ring-1 focus-within:ring-[#4E45D5] flex items-center gap-2 transition-colors">
              <Search className="w-4 h-4 text-[#5A586E] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                aria-label="Global search"
                onFocus={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredSearchResults.length > 0) {
                    e.preventDefault();
                    handleSearchNavigate(filteredSearchResults[0].href);
                  }
                }}
                placeholder={
                  isSuperAdmin
                    ? 'Search clients, plans, pages...'
                    : 'Search pages, products, orders...'
                }
                className="w-full h-full text-xs text-[#100E26] placeholder-[#5A586E] bg-transparent focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear global search"
                  className="p-0.5 rounded text-[#5A586E] hover:text-[#100E26]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isSearchOpen && (
              <div className="absolute right-0 z-50 mt-1.5 w-80 rounded-xl bg-white p-1.5 shadow-lg border border-[#E2E1EC] animate-in fade-in-50 zoom-in-95 duration-100">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5A586E]">
                  Quick Navigation
                </div>
                {filteredSearchResults.length === 0 ? (
                  <p className="px-3 py-4 text-xs text-[#5A586E] text-center">
                    No matching sections found.
                  </p>
                ) : (
                  <div className="max-h-64 overflow-y-auto space-y-0.5">
                    {filteredSearchResults.map((res) => (
                      <button
                        key={res.href}
                        type="button"
                        onClick={() => handleSearchNavigate(res.href)}
                        className="w-full px-2.5 py-2 rounded-lg text-left hover:bg-[#F7F7FB] flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#100E26] truncate">
                            {res.label}
                          </p>
                          <p className="text-[11px] text-[#5A586E] truncate">
                            {res.description}
                          </p>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#5A586E] shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === 'notifications' ? null : 'notifications'))
              }
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A586E] hover:text-[#100E26] hover:bg-[#F7F7FB] transition-colors relative cursor-pointer"
              aria-label="Notifications"
              aria-haspopup="true"
              aria-expanded={openMenu === 'notifications'}
              title="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E11D48] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {openMenu === 'notifications' && (
              <div className="absolute right-0 z-50 mt-1.5 w-80 rounded-xl bg-white p-2 shadow-lg border border-[#E2E1EC] animate-in fade-in-50 zoom-in-95 duration-100">
                <div className="px-2 py-1.5 flex items-center justify-between border-b border-[#E2E1EC] mb-1">
                  <span className="text-xs font-bold text-[#100E26]">
                    Notifications ({unreadCount} unread)
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-semibold text-[#4E45D5] hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto space-y-1">
                  {activeNotifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      className={`w-full p-2.5 rounded-lg text-left transition-colors flex items-start gap-2.5 ${
                        item.unread
                          ? 'bg-[#EEF2FF]/60 hover:bg-[#EEF2FF]'
                          : 'hover:bg-[#F7F7FB]'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          item.unread ? 'bg-[#4E45D5]' : 'bg-[#CBD5E1]'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#100E26] leading-snug">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#5A586E] mt-0.5 leading-snug">
                          {item.detail}
                        </p>
                        <p className="text-[10px] text-[#5A586E] mt-1 font-tabular">
                          {item.time}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 3. Help */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'help' ? null : 'help'))}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A586E] hover:text-[#100E26] hover:bg-[#F7F7FB] transition-colors cursor-pointer"
              aria-label="Help and documentation"
              aria-haspopup="true"
              aria-expanded={openMenu === 'help'}
              title="Help & Support"
            >
              <HelpCircle className="w-[18px] h-[18px]" />
            </button>

            {openMenu === 'help' && (
              <div className="absolute right-0 z-50 mt-1.5 w-72 rounded-xl bg-white p-2 shadow-lg border border-[#E2E1EC] animate-in fade-in-50 zoom-in-95 duration-100">
                <div className="px-2 py-1.5 border-b border-[#E2E1EC] mb-1">
                  <p className="text-xs font-bold text-[#100E26]">
                    Help & Platform Support
                  </p>
                  <p className="text-[11px] text-[#5A586E]">
                    TexLoom Operational Documentation
                  </p>
                </div>
                <div className="space-y-1 text-xs">
                  <Link
                    href={isSuperAdmin ? '/super-admin/support' : '/settings/catalogue-templates'}
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[#100E26] hover:bg-[#F7F7FB] transition-colors"
                  >
                    <LifeBuoy className="w-4 h-4 text-[#4E45D5] shrink-0" />
                    <span>{isSuperAdmin ? 'Open Support Desk' : 'Seller Help & Templates'}</span>
                  </Link>
                  <Link
                    href={isSuperAdmin ? '/super-admin/audit-logs' : '/settings/whatsapp-sharing'}
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[#100E26] hover:bg-[#F7F7FB] transition-colors"
                  >
                    <BookOpenCheck className="w-4 h-4 text-[#4E45D5] shrink-0" />
                    <span>
                      {isSuperAdmin ? 'Billing & Audit Governance' : 'WhatsApp Guide'}
                    </span>
                  </Link>
                </div>
                <div className="mt-1.5 pt-2 px-2.5 border-t border-[#E2E1EC] text-[11px] text-[#5A586E]">
                  Priority Support: <span className="font-semibold text-[#100E26]">support@texloom.in</span>
                </div>
              </div>
            )}
          </div>

          {/* 5. Current Admin / User Profile */}
          <div className="flex items-center gap-2.5 pl-2 sm:pl-2.5 border-l border-[#E2E1EC]">
            {isSuperAdmin ? (
              <div
                aria-hidden="true"
                className="w-8 h-8 rounded-full bg-[#EEF2FF] border border-[#C7D2FE] text-[#4338CA] flex items-center justify-center text-xs font-bold shrink-0"
              >
                <ShieldCheck className="w-4 h-4" />
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={CURRENT_SELLER.avatarUrl}
                alt={CURRENT_SELLER.name}
                className="w-8 h-8 rounded-full object-cover border border-[#E2E1EC] shrink-0"
              />
            )}
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-[#100E26] leading-tight truncate max-w-[130px]">
                {profileName}
              </span>
              <span className="text-[11px] text-[#5A586E] leading-tight truncate max-w-[150px]">
                {profileSub}
              </span>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
