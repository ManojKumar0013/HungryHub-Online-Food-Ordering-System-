import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../../types';
import { X, CheckCircle2, Clock, Phone, MessageSquare, MapPin, Bike, ShieldCheck, ChevronRight, AlertCircle } from 'lucide-react';

interface OrderTrackingModalProps {
  order: Order | null;
  onClose: () => void;
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  order,
  onClose,
}) => {
  if (!order) return null;

  const stages: OrderStatus[] = ['Placed', 'Preparing', 'Cooking', 'Packed', 'Out for Delivery', 'Delivered'];
  const currentStageIndex = stages.indexOf(order.status);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden my-6">
        {/* Top Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-800/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-sm text-[#FF6B00]">{order.id}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] uppercase">
                {order.status}
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">Estimated Arrival: <strong className="text-zinc-800 dark:text-zinc-200">{order.estimatedDeliveryTime}</strong></p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Timeline Stages */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">Order Progress Timeline</h4>
            <div className="relative flex items-center justify-between">
              {/* Connecting Bar */}
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-zinc-200 dark:bg-zinc-800 -translate-y-1/2 z-0" />
              <div
                className="absolute top-1/2 left-0 h-1 bg-[#FF6B00] -translate-y-1/2 z-0 transition-all duration-500"
                style={{ width: `${(currentStageIndex / (stages.length - 1)) * 100}%` }}
              />

              {stages.map((stg, idx) => {
                const isPassed = idx <= currentStageIndex;
                const isCurrent = idx === currentStageIndex;
                return (
                  <div key={stg} className="relative z-10 flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                        isPassed
                          ? 'bg-[#FF6B00] text-white ring-4 ring-[#FF6B00]/20'
                          : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'
                      } ${isCurrent ? 'scale-125' : ''}`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`mt-2 text-[10px] font-bold text-center max-w-[65px] ${
                        isPassed ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400'
                      }`}
                    >
                      {stg}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Partner Details Card */}
          {order.driverName && (
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={order.driverAvatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'}
                  alt={order.driverName}
                  className="w-12 h-12 rounded-2xl object-cover border-2 border-[#FF6B00]"
                />
                <div>
                  <h5 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{order.driverName}</h5>
                  <p className="text-xs text-zinc-500">Delivery partner</p>
                  <p className="text-[11px] font-mono text-[#FF6B00] font-bold mt-0.5">
                    Delivery OTP: <span className="bg-amber-500/10 px-1.5 py-0.5 rounded text-amber-600 dark:text-amber-400">{order.otp || '—'}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${order.driverPhone}`}
                  className="p-3 rounded-2xl bg-emerald-500 text-white hover:bg-emerald-600 transition-all shadow-md shadow-emerald-500/20"
                  title="Call rider"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>
          )}

          {/* Order Details List */}
          <div className="space-y-2 text-xs">
            <h5 className="font-bold text-zinc-400 uppercase tracking-wider">Ordered Items</h5>
            <div className="space-y-1 bg-zinc-50 dark:bg-zinc-800/40 p-3 rounded-2xl border border-zinc-200/50 dark:border-zinc-700/50">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>{item.quantity}x {item.food.name}</span>
                  <span className="font-bold">₹{item.itemTotal.toFixed(2)}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-700 flex justify-between font-bold text-sm text-zinc-900 dark:text-zinc-100">
                <span>{order.paymentStatus === 'Paid' ? 'Paid' : 'Due on delivery'} ({order.paymentMethod})</span>
                <span className="text-[#FF6B00]">₹{order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
};
