import { useState } from "react";
import { CalendarDays, Truck, X } from "lucide-react";

import {
  courierNames,
  type CourierName,
} from "@/model/CourierNameData";

interface ConfirmOrderModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (details: {
    courierName: CourierName;
    estimatedDeliveryAt: string;
  }) => Promise<boolean>;
}

export default function ConfirmOrderModal({
  isOpen,
  isSubmitting,
  onClose,
  onConfirm,
}: ConfirmOrderModalProps) {
  const [courierName, setCourierName] = useState<CourierName | "">("");
  const [estimatedDeliveryAt, setEstimatedDeliveryAt] = useState("");

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (!courierName || !estimatedDeliveryAt || isSubmitting) return;

    const success = await onConfirm({ courierName, estimatedDeliveryAt });
    if (success) {
      setCourierName("");
      setEstimatedDeliveryAt("");
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setCourierName("");
    setEstimatedDeliveryAt("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#0d1017]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold">Confirm Order</h2>
            <p className="mt-1 text-[10px] text-gray-500">
              Enter courier and delivery details.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-500 disabled:opacity-50 dark:hover:bg-white/10"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              Courier Name <span className="text-red-500">*</span>
            </span>
            <span className="relative block">
              <Truck size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={courierName}
                disabled={isSubmitting}
                onChange={(event) => setCourierName(event.target.value as CourierName | "")}
                className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 text-xs text-gray-800 outline-none transition focus:border-orange-500 disabled:opacity-50 dark:border-white/10 dark:bg-[#08090b] dark:text-gray-200"
              >
                <option value="">Select courier</option>
                {courierNames.map((courier) => (
                  <option key={courier.value} value={courier.value}>
                    {courier.label}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              Estimated Delivery Date <span className="text-red-500">*</span>
            </span>
            <span className="relative block">
              <CalendarDays size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={estimatedDeliveryAt}
                disabled={isSubmitting}
                onChange={(event) => setEstimatedDeliveryAt(event.target.value)}
                className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 text-xs text-gray-800 outline-none transition focus:border-orange-500 disabled:opacity-50 dark:border-white/10 dark:bg-[#08090b] dark:text-gray-200"
              />
            </span>
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!courierName || !estimatedDeliveryAt || isSubmitting}
            onClick={handleConfirm}
            className="rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Confirming..." : "Confirm Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
