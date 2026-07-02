import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  CreditCard, 
  Truck, 
  CheckCircle,
  Coins,
  Smartphone,
  Sparkles,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (
    productId: string, 
    delta: number, 
    selectedVariation?: Record<string, string>, 
    selectedVendor?: string
  ) => void;
  onRemoveItem: (
    productId: string, 
    selectedVariation?: Record<string, string>, 
    selectedVendor?: string
  ) => void;
  onClearCart: () => void;
  selectedLocation: string;
}

type CheckoutStep = 'cart' | 'details' | 'processing' | 'success';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  selectedLocation
}: CartDrawerProps) {
  const [step, setStep] = useState<CheckoutStep>('cart');
  const [paymentMethod, setPaymentMethod] = useState<'momo' | 'airtel' | 'cash'>('momo');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderId, setOrderId] = useState('');

  if (!isOpen) return null;

  // Computations using customPrice if available
  const subtotal = cartItems.reduce((acc, item) => {
    const itemPrice = item.customPrice !== undefined ? item.customPrice : item.product.price;
    return acc + (itemPrice * item.quantity);
  }, 0);
  
  // Free delivery criteria: if subtotal > 150,000 UGX, or all items have freeDelivery
  const isFreeDeliveryEligible = subtotal > 150000 || (cartItems.length > 0 && cartItems.every(item => item.product.freeDelivery));
  const deliveryFee = cartItems.length === 0 ? 0 : (isFreeDeliveryEligible ? 0 : 6500); // flat 6,500 Shs delivery
  const total = subtotal + deliveryFee;

  const handleCheckoutStart = () => {
    setStep('details');
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');
    
    // Simulate API network wait
    setTimeout(() => {
      const generatedId = `OM-${Math.floor(10000 + Math.random() * 90000)}-${selectedLocation.substring(0, 3).toUpperCase()}`;
      setOrderId(generatedId);
      setStep('success');
    }, 2500);
  };

  const handleCloseAndReset = () => {
    if (step === 'success') {
      onClearCart();
      setStep('cart');
      setPhoneNumber('');
      setCustomerName('');
      setCustomerAddress('');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="cart-drawer-container">
      {/* Dark overlay */}
      <div 
        className="absolute inset-0 bg-black/60 transition-opacity" 
        onClick={handleCloseAndReset}
      />

      {/* Slider Panel */}
      <div className="absolute inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl flex flex-col justify-between animate-slide-left">
        
        {/* HEADER */}
        <div className="p-4 border-b border-slate-100 bg-slate-900 text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-orange-500" size={20} />
            <h2 className="font-black text-sm uppercase tracking-wide">
              {step === 'cart' && `My Basket (${cartItems.length})`}
              {step === 'details' && 'Delivery & Payment'}
              {step === 'processing' && 'Securing Order'}
              {step === 'success' && 'Order Placed!'}
            </h2>
          </div>
          <button 
            onClick={handleCloseAndReset}
            className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* STEP 1: CART LIST */}
          {step === 'cart' && (
            <>
              {cartItems.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {cartItems.map((item) => {
                    const itemKey = `${item.product.id}-${item.selectedVendor || 'default'}-${JSON.stringify(item.selectedVariation || {})}`;
                    const activePrice = item.customPrice !== undefined ? item.customPrice : item.product.price;
                    return (
                      <div key={itemKey} className="py-4 flex gap-4">
                        {/* Product Thumbnail */}
                        <img
                          src={item.product.image}
                          alt={item.product.title}
                          className="w-16 h-16 object-contain rounded-lg bg-slate-50 border border-slate-100 p-1 flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />

                        {/* Product description */}
                        <div className="flex-1 space-y-1">
                          <h4 className="text-xs font-bold text-slate-800 line-clamp-2">
                            {item.product.title}
                          </h4>
                          
                          {/* Selected Variations */}
                          {item.selectedVariation && Object.entries(item.selectedVariation).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {Object.entries(item.selectedVariation).map(([vName, vVal]) => (
                                <span key={vName} className="bg-orange-50 text-orange-700 border border-orange-100/50 px-1.5 py-0.5 rounded text-[9px] font-bold">
                                  {vName}: {vVal}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Selected Vendor */}
                          {item.selectedVendor && (
                            <p className="text-[10px] text-slate-500 font-extrabold mt-0.5 flex items-center gap-1">
                              🛒 Seller: <span className="text-orange-600 font-black">{item.selectedVendor}</span>
                            </p>
                          )}

                          <div className="flex justify-between items-center">
                            <span className="text-xs font-black text-slate-900">
                              Shs {activePrice.toLocaleString()}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              Subtotal: Shs {(activePrice * item.quantity).toLocaleString()}
                            </span>
                          </div>

                          {/* Adjust Quantity */}
                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                              <button
                                onClick={() => onUpdateQuantity(item.product.id, -1, item.selectedVariation, item.selectedVendor)}
                                className="px-2 py-1 hover:bg-slate-200 text-slate-600 transition-colors"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="px-3 text-xs font-black text-slate-800 bg-white">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => onUpdateQuantity(item.product.id, 1, item.selectedVariation, item.selectedVendor)}
                                className="px-2 py-1 hover:bg-slate-200 text-slate-600 transition-colors"
                              >
                                <Plus size={12} />
                              </button>
                            </div>

                            <button
                              onClick={() => onRemoveItem(item.product.id, item.selectedVariation, item.selectedVendor)}
                              className="text-red-500 hover:text-red-700 p-1 rounded-full transition-colors"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Free shipping booster bar */}
                  <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-xs text-orange-800 mt-4 flex items-center gap-2">
                    <Sparkles className="text-orange-600 flex-shrink-0 animate-pulse" size={16} />
                    <span>
                      {subtotal > 150000 ? (
                        <strong>🎉 Congratulations! You unlocked FREE shipping inside Kampala!</strong>
                      ) : (
                        <span>Add <strong>Shs {(150000 - subtotal).toLocaleString()}</strong> more to enjoy FREE delivery!</span>
                      )}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto">
                    <ShoppingBag size={28} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-slate-800 font-bold text-sm">Your basket is empty</h3>
                    <p className="text-xs text-slate-400 font-medium">Add products from our flash sales or search catalog to get started.</p>
                  </div>
                  <button
                    onClick={onClose}
                    className="bg-orange-600 text-white px-6 py-2 rounded-xl text-xs font-bold shadow-sm"
                  >
                    Start Shopping
                  </button>
                </div>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT DETAILS & PAYMENT */}
          {step === 'details' && (
            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Shipment Details</span>
                <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  📍 Delivering to: <strong className="text-orange-600">{selectedLocation}</strong>
                </p>
              </div>

              {/* Customer Info */}
              <div className="space-y-3">
                <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Receiver Information</h3>
                
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Isaac Mukasa"
                    className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-orange-500 placeholder-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Detailed Address / Landmark</label>
                  <input
                    type="text"
                    required
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="e.g. Plot 12, Wandegeya Road, opposite Petrol Station"
                    className="w-full text-slate-900 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-orange-500 placeholder-slate-400"
                  />
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-3">
                <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Payment Method</h3>
                
                <div className="grid grid-cols-1 gap-2">
                  {/* MTN MoMo */}
                  <label className={`border rounded-xl p-3 flex items-center justify-between cursor-pointer transition-colors ${
                    paymentMethod === 'momo' ? 'border-yellow-500 bg-yellow-50/50' : 'border-slate-200 hover:bg-slate-50'
                  }`}>
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'momo'}
                        onChange={() => setPaymentMethod('momo')}
                        className="accent-yellow-500"
                      />
                      <div className="text-left">
                        <p className="text-xs font-black text-slate-800 flex items-center gap-1">
                          MTN Mobile Money <span className="bg-yellow-400 text-[8px] font-black px-1.5 py-0.2 rounded text-slate-950">MOMO</span>
                        </p>
                        <p className="text-[10px] text-slate-500">Pay securely with MoMo PIN prompt</p>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-slate-900 font-extrabold text-xs">MTN</div>
                  </label>

                  {/* Airtel Money */}
                  <label className={`border rounded-xl p-3 flex items-center justify-between cursor-pointer transition-colors ${
                    paymentMethod === 'airtel' ? 'border-red-500 bg-red-50/50' : 'border-slate-200 hover:bg-slate-50'
                  }`}>
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'airtel'}
                        onChange={() => setPaymentMethod('airtel')}
                        className="accent-red-600"
                      />
                      <div className="text-left">
                        <p className="text-xs font-black text-slate-800 flex items-center gap-1">
                          Airtel Money <span className="bg-red-600 text-[8px] font-black px-1.5 py-0.2 rounded text-white">AIRTEL</span>
                        </p>
                        <p className="text-[10px] text-slate-500">Instant mobile money secure prompt</p>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-extrabold text-xs">Air</div>
                  </label>

                  {/* Cash on Delivery */}
                  <label className={`border rounded-xl p-3 flex items-center justify-between cursor-pointer transition-colors ${
                    paymentMethod === 'cash' ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-200 hover:bg-slate-50'
                  }`}>
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'cash'}
                        onChange={() => setPaymentMethod('cash')}
                        className="accent-emerald-600"
                      />
                      <div className="text-left">
                        <p className="text-xs font-black text-slate-800 flex items-center gap-1">
                          Cash on Delivery <span className="bg-slate-200 text-[8px] font-black px-1.5 py-0.2 rounded text-slate-700">COD</span>
                        </p>
                        <p className="text-[10px] text-slate-500">Pay cash or MoMo upon packet receipt</p>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-extrabold text-xs">
                      <Coins size={14} />
                    </div>
                  </label>
                </div>
              </div>

              {/* Mobile phone for money prompt - FIXED STYLING */}
              {(paymentMethod === 'momo' || paymentMethod === 'airtel') && (
                <div className="space-y-1 p-3.5 bg-slate-900 text-white rounded-xl">
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1">
                    <Smartphone size={12} className="text-orange-500" /> Mobile Money Number (Uganda)
                  </label>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. 0772 123456 or 0702 123456"
                    className="w-full text-white bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-orange-500 placeholder-slate-400"
                  />
                  <p className="text-[9px] text-slate-400 font-medium">
                    * Make sure your phone is nearby. A USSD PIN approval request will launch on this line instantly.
                  </p>
                </div>
              )}

              {/* Buttons */}
              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-orange-600 hover:bg-orange-500 text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  Confirm Order &bull; Shs {total.toLocaleString()}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: PROCESSING */}
          {step === 'processing' && (
            <div className="py-20 text-center space-y-6">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
                <div className="absolute inset-0 rounded-full border-4 border-orange-600 border-t-transparent animate-spin" />
              </div>
              <div className="space-y-2">
                <h3 className="text-slate-900 font-black text-sm uppercase tracking-wider">Securing your order</h3>
                <p className="text-xs text-slate-500 font-medium px-6 leading-relaxed">
                  {paymentMethod === 'cash' 
                    ? 'Verifying delivery route inside Kampala...' 
                    : `Sending secure PIN confirmation prompt to Mobile Money line ${phoneNumber}...`}
                </p>
              </div>
              <p className="text-[10px] text-slate-400 font-medium italic animate-pulse">Please do not refresh or close this tab</p>
            </div>
          )}

          {/* STEP 4: SUCCESS */}
          {step === 'success' && (
            <div className="py-12 text-center space-y-6">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle size={36} />
              </div>
              
              <div className="space-y-1">
                <h3 className="font-black text-slate-900 text-lg">Web Order Successful!</h3>
                <p className="text-xs text-orange-600 font-extrabold">Order ID: {orderId}</p>
                <p className="text-xs text-slate-500 font-bold">Mwebale kusiima (Thank you for shopping!)</p>
              </div>

              {/* Summary container */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left text-xs space-y-2">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Customer:</span>
                  <span className="text-slate-900">{customerName}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Address:</span>
                  <span className="text-slate-900 truncate max-w-[200px]">{customerAddress}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Payment Type:</span>
                  <span className="text-slate-900 uppercase">{paymentMethod === 'cash' ? 'Cash on Delivery' : 'Mobile Money'}</span>
                </div>
                <div className="border-t border-slate-200 my-2 pt-2 flex justify-between font-black text-slate-900">
                  <span>Grand Total Paid:</span>
                  <span>Shs {total.toLocaleString()}</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 font-medium leading-relaxed px-4">
                ℹ️ A confirmation receipt SMS has been dispatched. Our local courier rider will phone you once they reach your landmark inside <strong>{selectedLocation}</strong>.
              </div>

              <div className="pt-4">
                <button
                  onClick={handleCloseAndReset}
                  className="w-full bg-slate-900 text-white font-extrabold py-3 rounded-xl text-xs transition-transform hover:scale-102 cursor-pointer"
                >
                  Return to Marketplace
                </button>
              </div>
            </div>
          )}

        </div>

        {/* FOOTER TOTALS (Only in Cart step) */}
        {step === 'cart' && cartItems.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-100 space-y-3">
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between font-semibold">
                <span>Items Subtotal:</span>
                <span className="text-slate-900 font-bold">Shs {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Kampala Delivery Fee:</span>
                <span className="text-emerald-600 font-bold">
                  {deliveryFee === 0 ? 'FREE' : `Shs ${deliveryFee.toLocaleString()}`}
                </span>
              </div>
              <div className="border-t border-slate-200 my-2" />
              <div className="flex justify-between items-baseline">
                <span className="font-extrabold text-sm text-slate-800">Total Price:</span>
                <span className="text-lg font-black text-slate-900">
                  Shs {total.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleCheckoutStart}
                className="w-full bg-orange-600 hover:bg-orange-500 text-white py-3.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={14} />
              </button>
              
              <div className="flex justify-center items-center gap-1.5 text-[9px] text-slate-400 font-semibold">
                <ShieldCheck size={12} className="text-emerald-600" />
                <span>OliMart Safe Checkout &bull; Pay on Delivery</span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
