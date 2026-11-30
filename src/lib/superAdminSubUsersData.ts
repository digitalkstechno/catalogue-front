export type TenantUserRole = 'Tenant Owner' | 'Admin' | 'Manager' | 'Staff' | 'Custom Role';
export type TenantUserStatus = 'Invited' | 'Active' | 'Disabled';
export type TenantPermissionAction = 'view' | 'create' | 'edit' | 'delete';

export type TenantModuleKey =
  | 'products'
  | 'stock'
  | 'catalogue'
  | 'buyers'
  | 'inquiries'
  | 'orders'
  | 'reports'
  | 'settings';

export type TenantPermissionsMap = Record<
  TenantModuleKey,
  Record<TenantPermissionAction, boolean>
>;

export interface TenantLoginActivity {
  id: string;
  timestamp: string;
  ipAddress: string;
  device: string;
  outcome: 'Success' | 'Blocked';
}

export interface SubUserRecord {
  id: string;
  userId: string;
  clientId: string;
  clientName: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: TenantUserRole;
  customRoleName?: string;
  permissions: TenantPermissionsMap;
  status: TenantUserStatus;
  invitationSentAt: string | null;
  lastLogin: string | null;
  loginActivity: TenantLoginActivity[];
}

export const TENANT_PERMISSION_MODULES: { key: TenantModuleKey; label: string }[] = [
  { key: 'products', label: 'Products' },
  { key: 'stock', label: 'Stock' },
  { key: 'catalogue', label: 'Catalogue' },
  { key: 'buyers', label: 'Buyers' },
  { key: 'inquiries', label: 'Inquiries' },
  { key: 'orders', label: 'Orders' },
  { key: 'reports', label: 'Reports' },
  { key: 'settings', label: 'Settings' },
];

export const TENANT_USER_ROLES: TenantUserRole[] = [
  'Tenant Owner',
  'Admin',
  'Manager',
  'Staff',
  'Custom Role',
];

export function createEmptyTenantPermissions(): TenantPermissionsMap {
  return TENANT_PERMISSION_MODULES.reduce((acc, m) => {
    acc[m.key] = { view: false, create: false, edit: false, delete: false };
    return acc;
  }, {} as TenantPermissionsMap);
}

function buildTenantPermissions(
  overrides: Partial<Record<TenantModuleKey, Partial<Record<TenantPermissionAction, boolean>>>>,
  all = false
): TenantPermissionsMap {
  return TENANT_PERMISSION_MODULES.reduce((acc, m) => {
    acc[m.key] = {
      view: all,
      create: all,
      edit: all,
      delete: all,
      ...(overrides[m.key] || {}),
    };
    return acc;
  }, {} as TenantPermissionsMap);
}

export const INITIAL_SUB_USERS: SubUserRecord[] = [
  {
    id: 'sub-1',
    userId: 'TU-2026-0101',
    clientId: 'cli-101',
    clientName: 'Rajesh Varma Textiles',
    fullName: 'Rajesh Varma',
    email: 'rajesh@varma-textiles.in',
    mobileNumber: '9825012345',
    role: 'Tenant Owner',
    permissions: buildTenantPermissions({}, true),
    status: 'Active',
    invitationSentAt: '14 Mar 2026, 10:15 AM',
    lastLogin: '30 Nov 2026, 09:45 AM',
    loginActivity: [
      { id: 'la-1', timestamp: '30 Nov 2026, 09:45 AM', ipAddress: '103.241.88.14', device: 'Chrome • Windows 11', outcome: 'Success' },
      { id: 'la-2', timestamp: '29 Nov 2026, 06:12 PM', ipAddress: '103.241.88.14', device: 'Chrome • Windows 11', outcome: 'Success' },
    ],
  },
  {
    id: 'sub-2',
    userId: 'TU-2026-0102',
    clientId: 'cli-101',
    clientName: 'Rajesh Varma Textiles',
    fullName: 'Meera Shah',
    email: 'meera@varma-textiles.in',
    mobileNumber: '9825045566',
    role: 'Manager',
    permissions: buildTenantPermissions({
      products: { view: true, create: true, edit: true },
      stock: { view: true, edit: true },
      catalogue: { view: true, create: true, edit: true },
      buyers: { view: true, create: true },
      inquiries: { view: true, edit: true },
      orders: { view: true, edit: true },
      reports: { view: true },
    }),
    status: 'Active',
    invitationSentAt: '22 Mar 2026, 11:30 AM',
    lastLogin: '29 Nov 2026, 05:18 PM',
    loginActivity: [
      { id: 'la-3', timestamp: '29 Nov 2026, 05:18 PM', ipAddress: '103.241.89.42', device: 'Safari • macOS', outcome: 'Success' },
    ],
  },
  {
    id: 'sub-3',
    userId: 'TU-2026-0103',
    clientId: 'cli-101',
    clientName: 'Rajesh Varma Textiles',
    fullName: 'Suresh Patel',
    email: 'suresh@varma-textiles.in',
    mobileNumber: '',
    role: 'Staff',
    permissions: buildTenantPermissions({
      products: { view: true },
      stock: { view: true, edit: true },
      orders: { view: true },
    }),
    status: 'Invited',
    invitationSentAt: '28 Nov 2026, 04:00 PM',
    lastLogin: null,
    loginActivity: [],
  },
  {
    id: 'sub-4',
    userId: 'TU-2026-0104',
    clientId: 'cli-102',
    clientName: 'Patel Looms Pvt Ltd',
    fullName: 'Harish Patel',
    email: 'harish@patellooms.com',
    mobileNumber: '9879045612',
    role: 'Tenant Owner',
    permissions: buildTenantPermissions({}, true),
    status: 'Active',
    invitationSentAt: '18 Jun 2026, 02:30 PM',
    lastLogin: '29 Nov 2026, 07:10 PM',
    loginActivity: [
      { id: 'la-4', timestamp: '29 Nov 2026, 07:10 PM', ipAddress: '49.36.112.90', device: 'Chrome • Android', outcome: 'Success' },
    ],
  },
  {
    id: 'sub-5',
    userId: 'TU-2026-0105',
    clientId: 'cli-102',
    clientName: 'Patel Looms Pvt Ltd',
    fullName: 'Kajal Desai',
    email: 'kajal@patellooms.com',
    mobileNumber: '9879011220',
    role: 'Custom Role',
    customRoleName: 'Catalogue Editor',
    permissions: buildTenantPermissions({
      products: { view: true, create: true, edit: true },
      catalogue: { view: true, create: true, edit: true },
    }),
    status: 'Active',
    invitationSentAt: '05 Jul 2026, 10:00 AM',
    lastLogin: '28 Nov 2026, 02:30 PM',
    loginActivity: [
      { id: 'la-5', timestamp: '28 Nov 2026, 02:30 PM', ipAddress: '49.36.112.90', device: 'Chrome • Windows 10', outcome: 'Success' },
    ],
  },
  {
    id: 'sub-6',
    userId: 'TU-2026-0106',
    clientId: 'cli-104',
    clientName: 'Ahmedabad Cotton Mills',
    fullName: 'Devendra Modi',
    email: 'devendra@ahmcotton.in',
    mobileNumber: '9824099887',
    role: 'Admin',
    permissions: buildTenantPermissions({ settings: { view: true, edit: false } }, true),
    status: 'Disabled',
    invitationSentAt: '10 Nov 2025, 09:30 AM',
    lastLogin: '08 Nov 2026, 04:15 PM',
    loginActivity: [
      { id: 'la-6', timestamp: '19 Nov 2026, 11:02 AM', ipAddress: '117.205.41.18', device: 'Chrome • Windows 11', outcome: 'Blocked' },
      { id: 'la-7', timestamp: '08 Nov 2026, 04:15 PM', ipAddress: '117.205.41.18', device: 'Chrome • Windows 11', outcome: 'Success' },
    ],
  },
];
