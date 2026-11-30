'use client';

import { useState, useMemo } from 'react';
import {
  ShoppingBag,
  IndianRupee,
  Users,
  Package,
  Eye,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';
import FilterDropdown from '@/components/FilterDropdown';
import CommonTable from '@/components/CommonTable';
import SalesOverviewChart from '@/components/SalesOverviewChart';
import TopSellingProductsChart from '@/components/TopSellingProductsChart';
import OrderDetailsDrawer from '@/components/OrderDetailsDrawer';
import ConfirmationModal from '@/components/ConfirmationModal';
import {
  STAT_CARDS_DATA,
  TODAY_ORDERS_DATA,
  ORDER_STATUS_FILTER_OPTIONS,
} from '@/lib/dashboardData';
import { INITIAL_ORDERS } from '@/lib/ordersData';
import { TableColumn, DashboardOrder, Order } from '@/types';
import { triggerToast } from '@/hooks/useToast';
import { recordAuditLog } from '@/lib/superAdminAuditLogsData';

function mapDashboardOrderToOrder(dashOrder: DashboardOrder, existingOrders: Order[]): Order {
  const cleanId = dashOrder.orderId.replace(/^#/, '');
  const matched = existingOrders.find((o) => o.id === cleanId);
  if (matched) return matched;

  const qtyNum = parseInt(dashOrder.quantity.replace(/[^0-9]/g, ''), 10) || 100;
  const totalNum = parseInt(dashOrder.totalAmount.replace(/[^0-9]/g, ''), 10) || 0;
  const status: Order['status'] =
    dashOrder.status === 'Accepted'
      ? 'accepted'
      : dashOrder.status === 'Rejected'
      ? 'rejected'
      : 'pending';

  return {
    id: cleanId,
    buyerName: dashOrder.buyerName,
    buyerCompany: dashOrder.buyerName,
    contactNumber: '+91 98250 00000',
    email: 'orders@texloom.in',
    city: 'Surat',
    deliveryAddress: dashOrder.buyerGst,
    productName: dashOrder.productName,
    designNumber: dashOrder.productSpecs,
    productImage: INITIAL_ORDERS[0]?.productImage || '',
    quantity: qtyNum,
    unitPrice: qtyNum > 0 ? Math.round(totalNum / qtyNum) : 0,
    totalAmount: totalNum,
    orderDate: 'Today',
    status,
  };
}

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [todayOrders, setTodayOrders] = useState<DashboardOrder[]>(TODAY_ORDERS_DATA);
  const [ordersList, setOrdersList] = useState<Order[]>(INITIAL_ORDERS);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [targetOrder, setTargetOrder] = useState<Order | null>(null);
  const [actionType, setActionType] = useState<'accept' | 'reject'>('accept');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Orders table data (search and filter will be handled by backend; frontend does not filter)
  const filteredOrders = todayOrders;

  const handleOpenOrderAction = (ord: Order, type: 'accept' | 'reject') => {
    setTargetOrder(ord);
    setActionType(type);
    setIsModalOpen(true);
  };

  const handleConfirmOrderAction = (remark?: string) => {
    if (!targetOrder) return;
    const newStatus = actionType === 'accept' ? 'accepted' : 'rejected';
    const updatedRemark = remark?.trim() || undefined;

    setOrdersList((prev) =>
      prev.map((o) =>
        o.id === targetOrder.id ? { ...o, status: newStatus, remark: updatedRemark } : o
      )
    );
    setTodayOrders((prev) =>
      prev.map((d) =>
        d.orderId.replace(/^#/, '') === targetOrder.id
          ? {
              ...d,
              status: newStatus === 'accepted' ? 'Accepted' : 'Rejected',
              statusVariant: newStatus === 'accepted' ? 'green' : 'red',
            }
          : d
      )
    );
    if (viewingOrder?.id === targetOrder.id) {
      setViewingOrder({ ...viewingOrder, status: newStatus, remark: updatedRemark });
    }

    recordAuditLog({
      userName: 'Rajesh Varma',
      module: 'ORDER',
      activity: 'STATUS CHANGED',
      details: `Order "${targetOrder.id}" (${targetOrder.buyerName}) was updated by Rajesh Varma: status changed from "${targetOrder.status}" to "${newStatus}"${
        updatedRemark ? ` (Remark: ${updatedRemark})` : ''
      }`,
    });

    triggerToast(actionType === 'accept' ? 'success' : 'error', `Order ${newStatus}`);
    setIsModalOpen(false);
    setTargetOrder(null);
  };

  // CommonTable columns definition
  const orderColumns: TableColumn<DashboardOrder>[] = useMemo(
    () => [
      {
        key: 'orderId',
        header: 'ORDER ID',
        width: '120px',
        render: (order) => (
          <span className="font-semibold text-[#4E45D5] font-tabular">
            {order.orderId}
          </span>
        ),
      },
      {
        key: 'buyerName',
        header: 'BUYER NAME',
        width: '260px',
        render: (order) => (
          <div>
            <div className="font-bold text-[#100E26] leading-tight">
              {order.buyerName}
            </div>
            <div className="text-[11px] text-[#5A586E] mt-0.5 font-tabular">
              {order.buyerGst}
            </div>
          </div>
        ),
      },
      {
        key: 'productName',
        header: 'FABRIC / SKU',
        render: (order) => (
          <div>
            <div className="font-semibold text-[#100E26] leading-tight">
              {order.productName}
            </div>
            <div className="text-[11px] text-[#5A586E] mt-0.5">
              {order.productSpecs}
            </div>
          </div>
        ),
      },
      {
        key: 'quantity',
        header: 'QUANTITY',
        width: '180px',
        render: (order) => (
          <span className="font-medium text-[#100E26] font-tabular">
            {order.quantity}
          </span>
        ),
      },
      {
        key: 'totalAmount',
        header: 'TOTAL AMOUNT',
        width: '140px',
        render: (order) => (
          <span className="font-bold text-[#100E26] font-tabular">
            {order.totalAmount}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'ORDER STATUS',
        width: '140px',
        render: (order) => (
          <StatusBadge
            label={order.status}
            variant={order.statusVariant}
            size="sm"
          />
        ),
      },
      {
        key: 'actions',
        header: 'ACTION',
        width: '80px',
        align: 'right',
        sticky: 'right',
        render: (order) => (
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setViewingOrder(mapDashboardOrderToOrder(order, ordersList))}
              className="btn-icon"
              title={`View details for ${order.orderId}`}
              aria-label={`View order ${order.orderId}`}
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        ),
      },
    ],
    [ordersList]
  );

  return (
    <div className="space-y-6">
      {/* 1. Page Header (Strict title/description, no action buttons on right) */}
      <PageHeader
        title="Dashboard"
        description="Real-time performance, wholesale order volumes, and inventory overview."
      />

      {/* 2. Four StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title={STAT_CARDS_DATA[0].title}
          value={STAT_CARDS_DATA[0].value}
          change={STAT_CARDS_DATA[0].change}
          changeType={STAT_CARDS_DATA[0].changeType}
          icon={<ShoppingBag className="w-5 h-5" />}
          iconBg="bg-[#EEF2FF] text-[#4E45D5]"
        />

        <StatCard
          title={STAT_CARDS_DATA[1].title}
          value={STAT_CARDS_DATA[1].value}
          change={STAT_CARDS_DATA[1].change}
          changeType={STAT_CARDS_DATA[1].changeType}
          icon={<IndianRupee className="w-5 h-5" />}
          iconBg="bg-[#EEF2FF] text-[#4E45D5]"
        />

        <StatCard
          title={STAT_CARDS_DATA[2].title}
          value={STAT_CARDS_DATA[2].value}
          change={STAT_CARDS_DATA[2].change}
          changeType={STAT_CARDS_DATA[2].changeType}
          icon={<Users className="w-5 h-5" />}
          iconBg="bg-[#EEF2FF] text-[#4E45D5]"
        />

        <StatCard
          title={STAT_CARDS_DATA[3].title}
          value={STAT_CARDS_DATA[3].value}
          change={STAT_CARDS_DATA[3].change}
          changeType={STAT_CARDS_DATA[3].changeType}
          icon={<Package className="w-5 h-5" />}
          iconBg="bg-[#EEF2FF] text-[#4E45D5]"
        />
      </div>

      {/* 3. Two Charts Side by Side (~2/3 and ~1/3 on desktop, stacked on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesOverviewChart />
        </div>
        <div className="lg:col-span-1">
          <TopSellingProductsChart />
        </div>
      </div>

      {/* 4. Today's Orders Section with CommonTable */}
      <div className="space-y-3 pt-2">
        <div>
          <h2
            className="text-lg font-bold text-[#100E26]"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Today&apos;s Orders
          </h2>
          <p className="text-xs text-[#5A586E] mt-0.5">
            Real-time purchase orders pending approval, dispatch, and billing verification.
          </p>
        </div>

        <CommonTable
          columns={orderColumns}
          data={filteredOrders}
          pageSize={5}
          searchPlaceholder="Search order ID, buyer name..."
          searchValue={searchQuery}
          onSearch={setSearchQuery}
          filters={
            <FilterDropdown
              label="Status"
              options={ORDER_STATUS_FILTER_OPTIONS}
              selected={statusFilter}
              onSelect={setStatusFilter}
              placeholder="All Statuses"
            />
          }
        />
      </div>

      {/* Order Details Drawer */}
      <OrderDetailsDrawer
        open={Boolean(viewingOrder)}
        onClose={() => setViewingOrder(null)}
        order={viewingOrder}
        onAccept={(ord) => handleOpenOrderAction(ord, 'accept')}
        onReject={(ord) => handleOpenOrderAction(ord, 'reject')}
      />

      {/* Accept / Reject ConfirmationModal */}
      {targetOrder && (
        <ConfirmationModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setTargetOrder(null);
          }}
          onConfirm={handleConfirmOrderAction}
          title={actionType === 'accept' ? 'Accept Order' : 'Reject Order'}
          description={
            actionType === 'accept'
              ? `Do you want to accept order ${targetOrder.id} placed by ${targetOrder.buyerName}?`
              : `Are you sure you want to reject order ${targetOrder.id} from ${targetOrder.buyerName}?`
          }
          variant={actionType === 'accept' ? 'success' : 'danger'}
          confirmText={actionType === 'accept' ? 'Accept Order' : 'Reject Order'}
          cancelText="Cancel"
          showRemark
          remarkRequired={actionType === 'reject'}
          remarkLabel={actionType === 'accept' ? 'Dispatch Remark / Notes' : 'Reason for Rejection'}
          remarkPlaceholder={
            actionType === 'accept'
              ? 'Add a remark for the buyer (optional)'
              : 'Specify rejection reason...'
          }
        />
      )}
    </div>
  );
}
