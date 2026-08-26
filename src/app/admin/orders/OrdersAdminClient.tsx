"use client";

import { useState, useTransition } from "react";
import {
  Search,
  Package,
  ChevronDown,
  ExternalLink,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  ShoppingBag,
  MapPin,
  Mail,
  Phone,
  Loader2,
  Filter,
  Printer,
} from "lucide-react";
import { updateOrderStatus } from "./actions";
import type { Order, OrderStatus } from "./actions";

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; icon: React.ElementType; color: string; bg: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10 border-yellow-500/20",
  },
  paid: {
    label: "Paid",
    icon: CheckCircle2,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  shipped: {
    label: "Shipped",
    icon: Truck,
    color: "text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircle2,
    color: "text-gold",
    bg: "bg-gold/10 border-gold/20",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    color: "text-red-400",
    bg: "bg-red-500/10 border-red-500/20",
  },
};

const STATUS_FLOW: OrderStatus[] = ["pending", "paid", "shipped", "delivered", "cancelled"];

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrdersAdminClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" || o.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  function handleStatusUpdate(id: string, status: OrderStatus) {
    setUpdatingId(id);
    startTransition(async () => {
      const result = await updateOrderStatus(id, status);
      if (result.success && result.order) {
        setOrders((prev) => prev.map((o) => (o.id === id ? (result.order as Order) : o)));
      }
      setUpdatingId(null);
    });
  }

  // Stats
  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    paid: orders.filter((o) => o.status === "paid").length,
    shipped: orders.filter((o) => o.status === "shipped").length,
  };

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Orders</h1>
        <p className="text-muted text-sm mt-1">Manage customer orders and payment information</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Orders", value: stats.total, color: "text-foreground" },
          { label: "Pending", value: stats.pending, color: "text-yellow-400" },
          { label: "Paid", value: stats.paid, color: "text-emerald-400" },
          { label: "Shipped", value: stats.shipped, color: "text-blue-400" },
        ].map((s) => (
          <div key={s.label} className="bg-white/3 border border-white/8 rounded-xl px-4 py-3">
            <p className="text-xs text-muted mb-1">{s.label}</p>
            <p className={`text-2xl font-display font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search order #, name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-gold/40 transition-colors"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as OrderStatus | "all")}
            className="pl-9 pr-8 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground focus:outline-none focus:border-gold/40 appearance-none transition-colors"
          >
            <option value="all" className="bg-[#111]">All Statuses</option>
            {STATUS_FLOW.map((s) => (
              <option key={s} value={s} className="bg-[#111] capitalize">{s}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
        </div>
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 text-center">
          <ShoppingBag className="w-12 h-12 text-muted opacity-40" />
          <p className="text-muted">
            {orders.length === 0
              ? "No orders yet. Orders will appear here once customers start purchasing."
              : "No orders match your filters."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((order) => {
            const cfg = STATUS_CONFIG[order.status];
            const StatusIcon = cfg.icon;
            const isExpanded = expandedId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden hover:border-white/15 transition-all"
              >
                {/* Order Row Header */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  className="w-full text-left px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="shrink-0 w-9 h-9 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4 text-gold" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-bold text-foreground">
                        {order.order_number}
                      </p>
                      <p className="text-xs text-muted truncate">{order.customer_name} · {order.customer_email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {cfg.label}
                    </span>
                    <span className="font-bold text-gold text-sm">{formatPrice(order.total)}</span>
                    <span className="text-xs text-muted hidden sm:block">{formatDate(order.created_at)}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-muted transition-transform shrink-0 ${isExpanded ? "rotate-180" : ""}`}
                    />
                  </div>
                </button>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="border-t border-white/8 px-5 py-5 flex flex-col gap-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Customer Info */}
                      <div>
                        <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Customer</h4>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2 text-sm text-foreground">
                            <Mail className="w-3.5 h-3.5 text-muted shrink-0" />
                            {order.customer_email}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-foreground">
                            <Phone className="w-3.5 h-3.5 text-muted shrink-0" />
                            {order.customer_phone}
                          </div>
                          <div className="flex items-start gap-2 text-sm text-foreground">
                            <MapPin className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" />
                            <span>
                              {order.address_line}, {order.city}, {order.province} {order.postal_code}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Shipping & Payment */}
                      <div>
                        <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Shipping & Payment</h4>
                        <div className="flex flex-col gap-2 text-sm">
                          {order.courier_name && (
                            <div className="flex items-center gap-2">
                              <Truck className="w-3.5 h-3.5 text-muted" />
                              <span className="text-foreground uppercase font-medium">{order.courier_name}</span>
                              {order.courier_service && <span className="text-muted">({order.courier_service})</span>}
                            </div>
                          )}
                          {order.tracking_id && (
                            <p className="text-muted">Tracking: <span className="text-foreground font-mono">{order.tracking_id}</span></p>
                          )}
                          {order.xendit_invoice_url && (
                            <a
                              href={order.xendit_invoice_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-gold hover:underline"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              View Xendit Invoice
                            </a>
                          )}
                          {order.paid_at && (
                            <p className="text-muted">Paid: <span className="text-emerald-400">{formatDate(order.paid_at)}</span></p>
                          )}
                          {['paid', 'shipped', 'delivered'].includes(order.status) && (
                            <a
                              href={`/admin/orders/${order.id}/print`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-blue-400 hover:underline mt-2 pt-2 border-t border-white/5"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              Print Shipping Label (Resi)
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div>
                      <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Items</h4>
                      <div className="flex flex-col gap-2">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                            <div className="flex items-center gap-3">
                              <span className="w-5 h-5 rounded-full bg-white/10 text-[10px] text-muted flex items-center justify-center shrink-0">
                                {item.quantity}
                              </span>
                              <span className="text-sm text-foreground">{item.product_name}</span>
                            </div>
                            <span className="text-sm text-gold font-medium">{formatPrice(item.subtotal)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-col gap-1 text-sm text-right">
                        <div className="flex justify-between text-muted">
                          <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-muted">
                          <span>Shipping</span><span>{formatPrice(order.shipping_cost)}</span>
                        </div>
                        <div className="flex justify-between text-foreground font-bold text-base pt-2 border-t border-white/10">
                          <span>Total</span><span className="text-gold">{formatPrice(order.total)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Status Update */}
                    <div className="flex flex-wrap gap-2">
                      <h4 className="text-xs font-semibold text-muted uppercase tracking-wider w-full">Update Status</h4>
                      {STATUS_FLOW.map((s) => {
                        const sCfg = STATUS_CONFIG[s];
                        const SIcon = sCfg.icon;
                        const isActive = order.status === s;
                        return (
                          <button
                            key={s}
                            onClick={() => handleStatusUpdate(order.id, s)}
                            disabled={isActive || isPending}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all
                              ${isActive
                                ? `${sCfg.bg} ${sCfg.color} cursor-default`
                                : "bg-white/5 border-white/10 text-muted hover:border-white/20 hover:text-foreground"
                              } disabled:opacity-70`}
                          >
                            {updatingId === order.id && isPending ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <SIcon className="w-3 h-3" />
                            )}
                            <span className="capitalize">{s}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
