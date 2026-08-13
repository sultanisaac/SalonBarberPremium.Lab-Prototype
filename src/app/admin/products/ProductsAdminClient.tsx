"use client";

import { useState, useTransition, useRef } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  CheckSquare,
  Square,
  X,
  Package,
  ImageIcon,
  Loader2,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
} from "lucide-react";
import { saveProduct, deleteProduct, deleteProducts } from "./actions";
import type { Product } from "./actions";

const CATEGORIES = ["pomade", "beard-oil", "shampoo", "wax", "styling-kit", "serum"];
const BADGES = [null, "NEW", "BESTSELLER"] as const;

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price);
}

const EMPTY_PRODUCT: Product = {
  id: "",
  name: "",
  slug: "",
  description: "",
  price: 0,
  category: "pomade",
  stock: 0,
  weight: 150,
  volume_ml: undefined,
  images: [],
  badge: null,
  is_active: true,
  created_at: "",
};

const BADGE_STYLES: Record<string, string> = {
  BESTSELLER: "bg-gold/20 text-gold border border-gold/30",
  NEW: "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30",
};

export default function ProductsAdminClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product>(EMPTY_PRODUCT);
  const [isNew, setIsNew] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [longPressId, setLongPressId] = useState<string | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const justLongPressed = useRef(false);
  const [imageInput, setImageInput] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      
      const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
      if (!apiKey) {
        alert("ImgBB API key is missing from environment variables.");
        setIsUploadingImage(false);
        return;
      }
      
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      });
      
      const data = await res.json();
      if (data.success) {
        setImageInput(data.data.url);
      } else {
        alert("Failed to upload image.");
      }
    } catch (error) {
      console.error("Image upload failed:", error);
      alert("An error occurred during upload.");
    } finally {
      setIsUploadingImage(false);
    }
  }

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  function openNew() {
    setEditingProduct({ ...EMPTY_PRODUCT });
    setIsNew(true);
    setImageInput("");
    setIsModalOpen(true);
  }

  function openEdit(p: Product) {
    setEditingProduct({ ...p });
    setIsNew(false);
    setImageInput(p.images?.[0] || "");
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingProduct(EMPTY_PRODUCT);
    setImageInput("");
  }

  function handleSave() {
    const productToSave: Product = {
      ...editingProduct,
      images: imageInput ? [imageInput] : [],
    };
    startTransition(async () => {
      const result = await saveProduct(productToSave);
      if (result.success && result.product) {
        setProducts((prev) => {
          const exists = prev.find((p) => p.id === result.product!.id);
          if (exists) return prev.map((p) => (p.id === result.product!.id ? result.product! : p));
          return [result.product!, ...prev];
        });
        closeModal();
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    startTransition(async () => {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    });
  }

  function handleBatchDelete() {
    if (!confirm(`Delete ${selectedIds.size} products?`)) return;
    startTransition(async () => {
      await deleteProducts(Array.from(selectedIds));
      setProducts((prev) => prev.filter((p) => !selectedIds.has(p.id)));
      setSelectedIds(new Set());
      setIsSelecting(false);
    });
  }

  function handleLongPressStart(id: string) {
    if (isSelecting) return;
    justLongPressed.current = false;
    longPressTimer.current = setTimeout(() => {
      setIsSelecting(true);
      setSelectedIds(new Set([id]));
      justLongPressed.current = true;
    }, 500);
  }

  function handleLongPressEnd() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function cancelSelection() {
    setSelectedIds(new Set());
    setIsSelecting(false);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Products</h1>
        <p className="text-muted text-sm mt-1">{products.length} total products</p>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-gold/40 transition-colors"
          />
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-gold text-background rounded-xl text-sm font-semibold hover:bg-gold/90 active:scale-95 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Product</span>
        </button>
      </div>

      {/* Selection Action Bar */}
      {isSelecting && (
        <div className="flex items-center justify-between px-4 py-3 mb-4 bg-gold/10 border border-gold/20 rounded-xl">
          <span className="text-sm font-medium text-gold">{selectedIds.size} selected</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() =>
                setSelectedIds(
                  selectedIds.size === filtered.length
                    ? new Set()
                    : new Set(filtered.map((p) => p.id))
                )
              }
              className="text-xs text-muted hover:text-foreground transition-colors"
            >
              {selectedIds.size === filtered.length ? "Deselect All" : "Select All"}
            </button>
            <button
              onClick={handleBatchDelete}
              disabled={selectedIds.size === 0 || isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg text-xs font-semibold hover:bg-red-500/30 disabled:opacity-50 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
            <button onClick={cancelSelection} className="text-muted hover:text-foreground transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 text-center">
          <Package className="w-12 h-12 text-muted opacity-40" />
          <p className="text-muted">No products found.</p>
          <button onClick={openNew} className="text-gold text-sm hover:underline">
            Add your first product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((product) => {
            const isSelected = selectedIds.has(product.id);
            return (
              <div
                key={product.id}
                onMouseDown={() => handleLongPressStart(product.id)}
                onMouseUp={handleLongPressEnd}
                onMouseLeave={handleLongPressEnd}
                onTouchStart={() => handleLongPressStart(product.id)}
                onTouchEnd={handleLongPressEnd}
                onTouchCancel={handleLongPressEnd}
                onClick={(e) => {
                  if (justLongPressed.current) {
                    // Prevent the click event from undoing the long-press selection
                    // But we don't reset justLongPressed here to avoid double-firing issues, 
                    // we can safely reset it on the next touch start or we can reset it in a small timeout
                    setTimeout(() => justLongPressed.current = false, 50);
                    return;
                  }
                  if (isSelecting) {
                    toggleSelect(product.id);
                  } else {
                    openEdit(product);
                  }
                }}
                className={`relative group bg-white/3 border rounded-2xl overflow-hidden transition-all duration-200 cursor-pointer
                  ${isSelected ? "border-gold/50 bg-gold/5" : "border-white/8 hover:border-white/20"}
                  ${!product.is_active ? "opacity-50" : ""}`}
              >
                {/* Selection Checkbox */}
                {isSelecting && (
                  <div className="absolute top-2 left-2 z-10">
                    {isSelected ? (
                      <CheckSquare className="w-5 h-5 text-gold" />
                    ) : (
                      <Square className="w-5 h-5 text-muted" />
                    )}
                  </div>
                )}

                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-white/5">
                  {product.images?.[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-8 h-8 text-muted/30" />
                    </div>
                  )}
                  {product.badge && (
                    <div className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${BADGE_STYLES[product.badge] || ""}`}>
                      {product.badge}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-3">
                  <p className="text-xs text-muted capitalize mb-0.5">{product.category}</p>
                  <h3 className="font-semibold text-foreground text-sm leading-tight line-clamp-2 mb-2">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-gold text-sm font-bold">{formatPrice(product.price)}</span>
                    <span className="text-xs text-muted">Stock: {product.stock}</span>
                  </div>
                </div>

                {/* Hover Actions */}
                {!isSelecting && (
                  <div className="absolute inset-0 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex items-center justify-center gap-3">
                    <button
                      onClick={(e) => { e.stopPropagation(); openEdit(product); }}
                      className="p-2.5 bg-gold/20 border border-gold/30 text-gold rounded-xl hover:bg-gold/30 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(product.id); }}
                      className="p-2.5 bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-end md:items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-[#111] border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#111] z-10">
              <h2 className="font-display font-bold text-foreground text-lg">
                {isNew ? "Add Product" : "Edit Product"}
              </h2>
              <button onClick={closeModal} className="text-muted hover:text-foreground transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 flex flex-col gap-5">
              {/* Name */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-muted uppercase tracking-wider">Product Name *</span>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. SBP Signature Pomade"
                  className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-gold/40 transition-colors"
                />
              </label>

              {/* Category & Badge */}
              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-muted uppercase tracking-wider">Category *</span>
                  <div className="relative">
                    <select
                      value={editingProduct.category}
                      onChange={(e) => setEditingProduct((p) => ({ ...p, category: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground focus:outline-none focus:border-gold/40 appearance-none transition-colors"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#111]">{c}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                  </div>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-muted uppercase tracking-wider">Badge</span>
                  <div className="relative">
                    <select
                      value={editingProduct.badge ?? ""}
                      onChange={(e) =>
                        setEditingProduct((p) => ({
                          ...p,
                          badge: (e.target.value || null) as Product["badge"],
                        }))
                      }
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground focus:outline-none focus:border-gold/40 appearance-none transition-colors"
                    >
                      <option value="" className="bg-[#111]">None</option>
                      <option value="NEW" className="bg-[#111]">NEW</option>
                      <option value="BESTSELLER" className="bg-[#111]">BESTSELLER</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                  </div>
                </label>
              </div>

              {/* Price & Stock */}
              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-muted uppercase tracking-wider">Price (IDR) *</span>
                  <input
                    type="number"
                    value={editingProduct.price || ""}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, price: Number(e.target.value) }))}
                    placeholder="125000"
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-gold/40 transition-colors"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-muted uppercase tracking-wider">Stock *</span>
                  <input
                    type="number"
                    value={editingProduct.stock || ""}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, stock: Number(e.target.value) }))}
                    placeholder="50"
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-gold/40 transition-colors"
                  />
                </label>
              </div>

              {/* Weight & Volume */}
              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-muted uppercase tracking-wider">Weight (g)</span>
                  <input
                    type="number"
                    value={editingProduct.weight || ""}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, weight: Number(e.target.value) }))}
                    placeholder="150"
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-gold/40 transition-colors"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-muted uppercase tracking-wider">Volume (ml)</span>
                  <input
                    type="number"
                    value={editingProduct.volume_ml || ""}
                    onChange={(e) =>
                      setEditingProduct((p) => ({
                        ...p,
                        volume_ml: e.target.value ? Number(e.target.value) : undefined,
                      }))
                    }
                    placeholder="100"
                    className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-gold/40 transition-colors"
                  />
                </label>
              </div>

              {/* Image Upload */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-muted uppercase tracking-wider">Product Image</span>
                <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
                  {imageInput ? (
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-[#111]">
                      <Image src={imageInput} alt="Preview" fill className="object-cover" />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-lg border border-dashed border-white/20 flex items-center justify-center shrink-0 bg-[#111]">
                      <ImageIcon className="w-6 h-6 text-muted" />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isUploadingImage}
                      className="w-full text-sm text-muted file:mr-4 file:py-2.5 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gold/10 file:text-gold hover:file:bg-gold/20 cursor-pointer disabled:opacity-50"
                    />
                    {isUploadingImage && <p className="text-[11px] text-gold mt-2 animate-pulse">Uploading to ImgBB...</p>}
                  </div>
                </div>
              </div>

              {/* Description */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-muted uppercase tracking-wider">Description</span>
                <textarea
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, description: e.target.value }))}
                  rows={3}
                  placeholder="Describe the product..."
                  className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-gold/40 resize-none transition-colors"
                />
              </label>

              {/* Active Toggle */}
              <div className="flex items-center justify-between px-4 py-3 bg-white/5 rounded-xl border border-white/10">
                <div>
                  <p className="text-sm font-medium text-foreground">Active (Visible in store)</p>
                  <p className="text-xs text-muted">Inactive products won't show in the store</p>
                </div>
                <button
                  onClick={() => setEditingProduct((p) => ({ ...p, is_active: !p.is_active }))}
                  className="text-gold"
                >
                  {editingProduct.is_active ? (
                    <ToggleRight className="w-8 h-8" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-muted" />
                  )}
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 flex gap-3 px-6 py-4 border-t border-white/10 bg-[#111]">
              <button
                onClick={closeModal}
                className="flex-1 py-3 border border-white/10 text-muted rounded-xl text-sm font-medium hover:border-white/20 hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isPending || !editingProduct.name || !editingProduct.price}
                className="flex-1 py-3 bg-gold text-background rounded-xl text-sm font-semibold hover:bg-gold/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                {isNew ? "Add Product" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
