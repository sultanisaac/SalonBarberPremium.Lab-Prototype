"use client";

import { useState, useEffect } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useRouter } from 'next/navigation';
import { ChevronRight, ArrowLeft, Loader2, MapPin, Package, CreditCard, User, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

export default function CheckoutClient() {
  const { items, getCartTotal, getCartCount, clearCart } = useCartStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [address, setAddress] = useState({ 
    line: '', 
    area_id: '', 
    display_area: '', 
    postal_code: '' 
  });
  
  // Area Search State
  const [areaSearchQuery, setAreaSearchQuery] = useState('');
  const [areaSearchResults, setAreaSearchResults] = useState<any[]>([]);
  const [isSearchingArea, setIsSearchingArea] = useState(false);

  // Shipping State
  const [rates, setRates] = useState<any[]>([]);
  const [selectedRate, setSelectedRate] = useState<any>(null);
  const [isLoadingRates, setIsLoadingRates] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect if cart empty
  useEffect(() => {
    if (mounted && items.length === 0 && step === 1) {
      router.push('/store');
    }
  }, [mounted, items, router, step]);


  const subtotal = getCartTotal();
  const shippingCost = selectedRate ? selectedRate.price : 0;
  const total = subtotal + shippingCost;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  // Search Areas Debounced
  useEffect(() => {
    if (areaSearchQuery.length < 3) {
      setAreaSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingArea(true);
      try {
        const res = await fetch(`/api/store/search-areas?q=${encodeURIComponent(areaSearchQuery)}`);
        const data = await res.json();
        if (data.areas) {
          setAreaSearchResults(data.areas);
        }
      } catch (e) {
        console.error('Failed to search areas', e);
      } finally {
        setIsSearchingArea(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [areaSearchQuery]);

  const fetchRates = async () => {
    setIsLoadingRates(true);

    // Mock rates for dummy address if no area_id is selected (Prototype)
    if (!address.area_id) {
      setTimeout(() => {
        setRates([
          { courier_service_code: 'DUMMY_REG', company: 'DUMMY', courier_service_name: 'Regular Delivery', price: 15000, duration: '2-3 days' },
          { courier_service_code: 'DUMMY_FAST', company: 'DUMMY', courier_service_name: 'Express Delivery', price: 25000, duration: '1 day' }
        ]);
        setIsLoadingRates(false);
      }, 500);
      return;
    }

    try {
      const res = await fetch('/api/store/shipping-rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination_area_id: address.area_id,
          items: items.map(i => ({
            name: i.name,
            price: i.price,
            weight: i.weight || 150,
            quantity: i.quantity
          }))
        })
      });
      const data = await res.json();
      if (data.pricing) {
        setRates(data.pricing);
      } else {
        toast.error('Failed to get shipping rates');
      }
    } catch (e) {
      console.error(e);
      toast.error('Failed to get shipping rates');
    } finally {
      setIsLoadingRates(false);
    }
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!contact.name || !contact.email || !contact.phone) return toast.error('Please fill all contact fields');
      setStep(2);
    } else if (step === 2) {
      if (!address.line || !address.display_area || !address.postal_code) return toast.error('Please fill all address fields');
      setStep(3);
      fetchRates();
    } else if (step === 3) {
      if (!selectedRate) return toast.error('Please select a shipping method');
      setStep(4);
    }
  };

  const handleCheckout = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/store/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact,
          address,
          items,
          selectedRate,
          subtotal,
          shippingCost,
          total
        })
      });
      const data = await res.json();
      
      if (res.ok && data.invoiceUrl) {
        clearCart();
        window.location.href = data.invoiceUrl;
      } else {
        toast.error(data.error || 'Failed to create order');
        setIsSubmitting(false);
      }
    } catch (e) {
      console.error(e);
      toast.error('An error occurred during checkout');
      setIsSubmitting(false);
    }
  };

  const steps = [
    { num: 1, title: 'Contact', icon: User },
    { num: 2, title: 'Address', icon: MapPin },
    { num: 3, title: 'Shipping', icon: Package },
    { num: 4, title: 'Payment', icon: CreditCard },
  ];

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column - Checkout Steps */}
        <div className="flex-[3]">
          <button onClick={() => step > 1 ? setStep(step - 1) : router.back()} className="inline-flex items-center text-sm text-muted hover:text-gold transition-colors mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {step > 1 ? 'Back to previous step' : 'Back to Store'}
          </button>

          <h1 className="text-3xl font-display font-bold text-foreground mb-8">Checkout</h1>

          {/* Stepper */}
          <div className="flex items-center justify-between mb-8 overflow-x-auto pb-4 scrollbar-hide">
            {steps.map((s, i) => {
              const Icon = s.icon;
              const isActive = step === s.num;
              const isPast = step > s.num;
              return (
                <div key={s.num} className="flex items-center">
                  <div className={`flex items-center gap-2 ${isActive ? 'text-gold' : isPast ? 'text-foreground' : 'text-muted/50'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors ${isActive ? 'border-gold bg-gold/10' : isPast ? 'border-foreground bg-white/5' : 'border-muted/30 bg-transparent'}`}>
                      {isPast ? '✓' : <Icon className="w-4 h-4" />}
                    </div>
                    <span className="font-medium text-sm hidden sm:block">{s.title}</span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`w-8 sm:w-16 h-px mx-2 sm:mx-4 ${isPast ? 'bg-gold/50' : 'bg-white/10'}`} />
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 backdrop-blur-md">
            
            {/* Step 1: Contact */}
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <h2 className="text-xl font-display font-bold text-foreground mb-6">Contact Information</h2>
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-sm text-muted block mb-1.5">Full Name</span>
                    <input type="text" value={contact.name} onChange={e => setContact({...contact, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-gold/50 transition-colors" placeholder="John Doe" />
                  </label>
                  <label className="block">
                    <span className="text-sm text-muted block mb-1.5">Email Address</span>
                    <input type="email" value={contact.email} onChange={e => setContact({...contact, email: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-gold/50 transition-colors" placeholder="john@example.com" />
                  </label>
                  <label className="block">
                    <span className="text-sm text-muted block mb-1.5">Phone Number (WhatsApp preferred)</span>
                    <input type="tel" value={contact.phone} onChange={e => setContact({...contact, phone: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-gold/50 transition-colors" placeholder="081234567890" />
                  </label>
                </div>
                <button onClick={handleNextStep} className="mt-8 w-full py-4 bg-gold text-background rounded-xl font-bold text-lg hover:bg-gold/90 transition-transform active:scale-95">
                  Continue to Address
                </button>
              </div>
            )}

            {/* Step 2: Address */}
            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <h2 className="text-xl font-display font-bold text-foreground mb-6">Shipping Address</h2>
                <div className="space-y-4">
                  <div className="relative">
                    <label className="block">
                      <span className="text-sm text-muted block mb-1.5">Search District/City (Kecamatan/Kota)</span>
                      <input 
                        type="text" 
                        value={areaSearchQuery} 
                        onChange={e => {
                          setAreaSearchQuery(e.target.value);
                          setAddress(prev => ({...prev, area_id: '', display_area: e.target.value})); // reset selection and set display_area
                        }} 
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-gold/50 transition-colors" 
                        placeholder="e.g. Kebayoran Baru, Jakarta Selatan" 
                      />
                    </label>
                    
                    {/* Area Search Dropdown */}
                    {isSearchingArea && (
                      <div className="absolute z-10 w-full mt-1 bg-black/90 border border-white/10 rounded-xl p-4 text-center">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto text-gold" />
                      </div>
                    )}
                    {!isSearchingArea && areaSearchResults.length > 0 && !address.area_id && (
                      <ul className="absolute z-10 w-full mt-1 bg-[#1a1a1a] border border-white/10 rounded-xl overflow-hidden max-h-60 overflow-y-auto shadow-2xl">
                        {areaSearchResults.map((area: any) => (
                          <li key={area.id}>
                            <button 
                              className="w-full text-left px-4 py-3 hover:bg-white/5 text-sm transition-colors border-b border-white/5 last:border-0"
                              onClick={() => {
                                setAddress(prev => ({...prev, area_id: area.id, display_area: area.name}));
                                setAreaSearchQuery(area.name);
                                setAreaSearchResults([]);
                              }}
                            >
                              {area.name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {address.area_id && (
                      <div className="mt-2 text-sm text-emerald-400 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" /> Area Selected
                      </div>
                    )}
                  </div>
                  
                  <label className="block">
                    <span className="text-sm text-muted block mb-1.5">Postal Code</span>
                    <input type="text" value={address.postal_code} onChange={e => setAddress({...address, postal_code: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-gold/50 transition-colors" placeholder="12345" />
                  </label>

                  <label className="block">
                    <span className="text-sm text-muted block mb-1.5">Full Address (Street, Building, Unit)</span>
                    <textarea rows={3} value={address.line} onChange={e => setAddress({...address, line: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-gold/50 transition-colors resize-none" placeholder="Jl. Jend. Sudirman No.1, RT.1/RW.1..." />
                  </label>
                </div>
                <button onClick={handleNextStep} disabled={!areaSearchQuery} className="mt-8 w-full py-4 bg-gold text-background rounded-xl font-bold text-lg hover:bg-gold/90 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                  Calculate Shipping
                </button>
              </div>
            )}

            {/* Step 3: Shipping Rates */}
            {step === 3 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <h2 className="text-xl font-display font-bold text-foreground mb-6">Select Shipping Method</h2>
                
                {isLoadingRates ? (
                  <div className="py-12 flex flex-col items-center text-muted">
                    <Loader2 className="w-8 h-8 animate-spin text-gold mb-4" />
                    <p>Fetching live rates...</p>
                  </div>
                ) : rates.length === 0 ? (
                  <div className="py-12 text-center text-muted border border-white/10 rounded-xl bg-white/5">
                    <p>No shipping couriers available for this destination.</p>
                    <button onClick={() => setStep(2)} className="text-gold mt-2 hover:underline">Change Address</button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {rates.map((rate: any, idx: number) => {
                      const isSelected = selectedRate?.courier_service_code === rate.courier_service_code;
                      return (
                        <div 
                          key={idx} 
                          onClick={() => setSelectedRate(rate)}
                          className={`p-4 border rounded-xl cursor-pointer transition-all flex items-center justify-between
                            ${isSelected ? 'border-gold bg-gold/5' : 'border-white/10 bg-black/40 hover:border-gold/30 hover:bg-white/5'}`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${isSelected ? 'border-gold' : 'border-muted'}`}>
                              {isSelected && <div className="w-3 h-3 rounded-full bg-gold" />}
                            </div>
                            <div>
                              <p className="font-bold text-foreground uppercase">{rate.company} - {rate.courier_service_name}</p>
                              <p className="text-xs text-muted">Est. {rate.duration}</p>
                            </div>
                          </div>
                          <div className="font-bold text-gold">
                            {formatPrice(rate.price)}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
                
                <button onClick={handleNextStep} disabled={!selectedRate} className="mt-8 w-full py-4 bg-gold text-background rounded-xl font-bold text-lg hover:bg-gold/90 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                  Continue to Payment
                </button>
              </div>
            )}

            {/* Step 4: Payment Review */}
            {step === 4 && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <h2 className="text-xl font-display font-bold text-foreground mb-6">Review & Pay</h2>
                
                <div className="space-y-6">
                  <div className="bg-black/40 p-5 rounded-xl border border-white/5">
                    <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">Delivery To</h3>
                    <p className="font-medium">{contact.name}</p>
                    <p className="text-sm text-muted">{contact.phone}</p>
                    <p className="text-sm text-muted mt-2">{address.line}</p>
                    <p className="text-sm text-muted">{address.display_area}, {address.postal_code}</p>
                  </div>
                  
                  <div className="bg-black/40 p-5 rounded-xl border border-white/5">
                    <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">Shipping Method</h3>
                    <div className="flex justify-between items-center">
                      <p className="font-bold uppercase">{selectedRate.company} - {selectedRate.courier_service_name}</p>
                      <p className="font-bold text-gold">{formatPrice(selectedRate.price)}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 bg-gold/10 border border-gold/20 p-5 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gold">Total Amount to Pay</p>
                    <p className="text-2xl font-bold text-foreground">{formatPrice(total)}</p>
                  </div>
                </div>

                <button 
                  onClick={handleCheckout} 
                  disabled={isSubmitting} 
                  className="mt-6 w-full py-4 bg-gold text-background rounded-xl font-bold text-lg hover:bg-gold/90 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(201,169,110,0.2)]"
                >
                  {isSubmitting ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                  ) : (
                    <>Pay securely with Xendit <ChevronRight className="w-5 h-5" /></>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="flex-[2]">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sticky top-28 backdrop-blur-md">
            <h2 className="text-xl font-display font-bold text-foreground mb-6 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-gold" /> Order Summary
            </h2>
            
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {items.map(item => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-16 h-16 bg-white/5 rounded-lg overflow-hidden relative shrink-0">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Package className="w-6 h-6 text-muted/30" /></div>
                    )}
                    <div className="absolute -top-2 -right-2 w-5 h-5 bg-gold text-background rounded-full flex items-center justify-center text-[10px] font-bold">
                      {item.quantity}
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold line-clamp-2">{item.name}</p>
                    <p className="text-sm text-gold mt-1">{formatPrice(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-3 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span>{step >= 4 ? formatPrice(shippingCost) : 'Calculated in step 3'}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-4 border-t border-white/10 text-foreground">
                <span>Total</span>
                <span className="text-gold">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
