export type PermissionAction = 'view' | 'create' | 'edit' | 'delete';

export type PermissionModuleKey =
  | 'overview'
  | 'clients'
  | 'sub-users'
  | 'plans'
  | 'subscriptions'
  | 'payments-invoices'
  | 'usage-limits'
  | 'support'
  | 'notifications'
  | 'reports'
  | 'staff-roles'
  | 'settings'
  | 'audit-logs';

export interface ModulePermissions {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export type RolePermissionsMap = Record<PermissionModuleKey, ModulePermissions>;

export interface StaffRole {
  id: string;
  name: string;
  mfaRequired?: boolean;
  permissions: RolePermissionsMap;
  updatedAt: string;
}

export type StaffUserStatus = 'Invited' | 'Active' | 'Disabled';

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  password: string;
  contactNo: string;
  roleId: string;
  status: StaffUserStatus;
  mfaEnabled: boolean;
  lastLogin: string | null;
  createdAt: string;
}

export const PRIVILEGED_ROLE_IDS = new Set([
  'role-super-admin',
  'role-operation-admin',
  'role-billing-admin',
]);

export function isPrivilegedRole(role?: StaffRole | null): boolean {
  if (!role) return false;
  return Boolean(role.mfaRequired || PRIVILEGED_ROLE_IDS.has(role.id));
}

export interface PermissionModuleMeta {
  key: PermissionModuleKey;
  label: string;
}

export const PERMISSION_MODULES: PermissionModuleMeta[] = [
  { key: 'overview', label: 'Overview & KPIs' },
  { key: 'clients', label: 'Clients' },
  { key: 'sub-users', label: 'Sub-users' },
  { key: 'plans', label: 'Plans' },
  { key: 'subscriptions', label: 'Subscriptions' },
  { key: 'payments-invoices', label: 'Payments & Invoices' },
  { key: 'usage-limits', label: 'Usage & Limits' },
  { key: 'support', label: 'Support' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'reports', label: 'Reports' },
  { key: 'staff-roles', label: 'Staff & Roles' },
  { key: 'settings', label: 'Settings' },
  { key: 'audit-logs', label: 'Audit Logs' },
];

export function createEmptyPermissions(): RolePermissionsMap {
  return PERMISSION_MODULES.reduce((acc, mod) => {
    acc[mod.key] = { view: false, create: false, edit: false, delete: false };
    return acc;
  }, {} as RolePermissionsMap);
}

function buildPermissions(
  overrides: Partial<Record<PermissionModuleKey, Partial<ModulePermissions>>>,
  defaultPerms: ModulePermissions = { view: false, create: false, edit: false, delete: false }
): RolePermissionsMap {
  return PERMISSION_MODULES.reduce((acc, mod) => {
    acc[mod.key] = {
      ...defaultPerms,
      ...(overrides[mod.key] || {}),
    };
    return acc;
  }, {} as RolePermissionsMap);
}

export const INITIAL_STAFF_ROLES: StaffRole[] = [
  {
    id: 'role-super-admin',
    name: 'Super Admin',
    mfaRequired: true,
    permissions: buildPermissions({}, { view: true, create: true, edit: true, delete: true }),
    updatedAt: '2026-11-01',
  },
  {
    id: 'role-operation-admin',
    name: 'Operation Admin',
    mfaRequired: true,
    permissions: buildPermissions({
      overview: { view: true },
      clients: { view: true, create: true, edit: true, delete: false },
      'sub-users': { view: true, create: true, edit: true, delete: true },
      'usage-limits': { view: true, edit: true },
      support: { view: true, create: true, edit: true },
      notifications: { view: true, create: true },
      reports: { view: true },
      'audit-logs': { view: true },
    }),
    updatedAt: '2026-11-05',
  },
  {
    id: 'role-billing-admin',
    name: 'Billing Admin',
    mfaRequired: true,
    permissions: buildPermissions({
      overview: { view: true },
      clients: { view: true },
      plans: { view: true, create: true, edit: true, delete: false },
      subscriptions: { view: true, create: true, edit: true, delete: false },
      'payments-invoices': { view: true, create: true, edit: true, delete: false },
      reports: { view: true },
      'audit-logs': { view: true },
    }),
    updatedAt: '2026-11-08',
  },
  {
    id: 'role-support-agent',
    name: 'Support Agent',
    permissions: buildPermissions({
      overview: { view: true },
      clients: { view: true },
      'sub-users': { view: true },
      subscriptions: { view: true },
      'usage-limits': { view: true },
      support: { view: true, create: true, edit: true, delete: false },
      notifications: { view: true },
    }),
    updatedAt: '2026-11-12',
  },
  {
    id: 'role-sales-manager',
    name: 'Sales Manager',
    permissions: buildPermissions({
      overview: { view: true },
      clients: { view: true, create: true, edit: true },
      plans: { view: true },
      subscriptions: { view: true, create: true, edit: true },
      notifications: { view: true, create: true },
      reports: { view: true },
    }),
    updatedAt: '2026-11-15',
  },
];

export const INITIAL_STAFF_USERS: StaffUser[] = [
  {
    id: 'usr-sa-01',
    name: 'Vikram Mehta',
    email: 'vikram.mehta@texloom.in',
    password: '••••••••',
    contactNo: '9825011223',
    roleId: 'role-super-admin',
    status: 'Active',
    mfaEnabled: true,
    lastLogin: '28 Nov 2026, 10:15 AM',
    createdAt: '2026-08-12',
  },
  {
    id: 'usr-sa-02',
    name: 'Neha Deshmukh',
    email: 'neha.deshmukh@texloom.in',
    password: '••••••••',
    contactNo: '9820455671',
    roleId: 'role-operation-admin',
    status: 'Active',
    mfaEnabled: true,
    lastLogin: '27 Nov 2026, 06:42 PM',
    createdAt: '2026-09-03',
  },
  {
    id: 'usr-sa-03',
    name: 'Karan Malhotra',
    email: 'karan.malhotra@texloom.in',
    password: '••••••••',
    contactNo: '9879123400',
    roleId: 'role-billing-admin',
    status: 'Active',
    mfaEnabled: true,
    lastLogin: '28 Nov 2026, 09:08 AM',
    createdAt: '2026-09-18',
  },
  {
    id: 'usr-sa-04',
    name: 'Pooja Iyer',
    email: 'pooja.iyer@texloom.in',
    password: '••••••••',
    contactNo: '9840198765',
    roleId: 'role-support-agent',
    status: 'Invited',
    mfaEnabled: false,
    lastLogin: null,
    createdAt: '2026-10-05',
  },
  {
    id: 'usr-sa-05',
    name: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@texloom.in',
    password: '••••••••',
    contactNo: '9765432109',
    roleId: 'role-sales-manager',
    status: 'Active',
    mfaEnabled: false,
    lastLogin: '26 Nov 2026, 04:30 PM',
    createdAt: '2026-10-21',
  },
  {
    id: 'usr-sa-06',
    name: 'Ananya Joshi',
    email: 'ananya.joshi@texloom.in',
    password: '••••••••',
    contactNo: '9811223344',
    roleId: 'role-support-agent',
    status: 'Disabled',
    mfaEnabled: false,
    lastLogin: '14 Nov 2026, 01:20 PM',
    createdAt: '2026-11-02',
  },
];

const ROLES_STORAGE_KEY = 'texloom_sa_staff_roles_v1';
const USERS_STORAGE_KEY = 'texloom_sa_staff_users_v1';

export function loadStaffRoles(): StaffRole[] {
  if (typeof window === 'undefined') return INITIAL_STAFF_ROLES;
  try {
    const raw = window.localStorage.getItem(ROLES_STORAGE_KEY);
    if (!raw) return INITIAL_STAFF_ROLES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_STAFF_ROLES;
  } catch {
    return INITIAL_STAFF_ROLES;
  }
}

export function saveStaffRoles(roles: StaffRole[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(roles));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStaffUsers(): StaffUser[] {
  if (typeof window === 'undefined') return INITIAL_STAFF_USERS;
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return INITIAL_STAFF_USERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_STAFF_USERS;
    return parsed.map((u: StaffUser & { isActive?: boolean }) => ({
      ...u,
      status: u.status || (u.isActive === false ? 'Disabled' : 'Active'),
      lastLogin: u.lastLogin ?? null,
    }));
  } catch {
    return INITIAL_STAFF_USERS;
  }
}

export function saveStaffUsers(users: StaffUser[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

export function countRolePermissions(permissions: RolePermissionsMap): {
  enabledActions: number;
  totalActions: number;
  enabledModules: number;
  totalModules: number;
} {
  let enabledActions = 0;
  let enabledModules = 0;
  const totalModules = PERMISSION_MODULES.length;
  const totalActions = totalModules * 4;

  for (const mod of PERMISSION_MODULES) {
    const p = permissions[mod.key];
    if (!p) continue;
    const modCount = [p.view, p.create, p.edit, p.delete].filter(Boolean).length;
    enabledActions += modCount;
    if (modCount > 0) enabledModules += 1;
  }

  return { enabledActions, totalActions, enabledModules, totalModules };
}
