import { useEffect, useState } from "react";
import {
  Save,
  X,
  Home,
  BriefcaseBusiness,
  MapPin,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/* ------------------------------------------------------------------ */
/* Shared types & helpers (UserProfile bhi inhe import karta hai)      */
/* ------------------------------------------------------------------ */

export type AddressType = "Home" | "Work" | "Other";

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressType: AddressType;
  isDefault: boolean;
}

export const emptyAddress: Address = {
  id: "",
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  addressType: "Home",
  isDefault: false,
};

export const getAddressIcon = (type: AddressType) => {
  if (type === "Home") return Home;
  if (type === "Work") return BriefcaseBusiness;
  return MapPin;
};

const primaryButton = "bg-[#FF6B00] text-white hover:bg-[#E85D00]";

const inputClass =
  "h-11 border-gray-200 bg-gray-50 focus-visible:ring-[#FF6B00] dark:border-gray-700 dark:bg-gray-950 dark:text-white";

/* ------------------------------------------------------------------ */
/* Reusable address input                                              */
/* ------------------------------------------------------------------ */

interface AddressFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  required?: boolean;
  onChange: (value: string) => void;
}

const AddressField = ({
  label,
  value,
  placeholder,
  required = false,
  onChange,
}: AddressFieldProps) => (
  <div className="space-y-2">
    <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}
      {required && <span className="text-red-500"> *</span>}
    </Label>

    <Input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className={inputClass}
    />
  </div>
);

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

interface AddressFormModalProps {
  /** Form ki starting values (edit ke liye existing address, add ke liye default values) */
  initialValues: Address;
  /** true = "Edit Address", false = "Add New Address" */
  isEditing: boolean;
  onSave: (address: Address) => void;
  onClose: () => void;
}

/**
 * Parent isse sirf tab render kare jab modal open ho:
 *   {showForm && <AddressFormModal ... />}
 * Isse har baar form ka state fresh initialValues se start hota hai.
 */
const AddressFormModal = ({
  initialValues,
  isEditing,
  onSave,
  onClose,
}: AddressFormModalProps) => {
  const [form, setForm] = useState<Address>(initialValues);

  const handleChange = (field: keyof Address, value: string | boolean) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = () => {
    const requiredFields = [
      form.fullName,
      form.phone,
      form.addressLine1,
      form.city,
      form.state,
      form.postalCode,
    ];

    if (requiredFields.some((field) => !field.trim())) {
      alert("Please fill all required address fields.");
      return;
    }

    onSave(form);
  };

  // Escape dabane par modal band ho
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="address-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div>
            <h2 id="address-modal-title" className="text-lg font-bold">
              {isEditing ? "Edit Address" : "Add New Address"}
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your delivery address details.
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close address form"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5">
          <div className="space-y-2">
            <Label>Address Type</Label>

            <div className="grid grid-cols-3 gap-3">
              {(["Home", "Work", "Other"] as AddressType[]).map((type) => {
                const Icon = getAddressIcon(type);

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleChange("addressType", type)}
                    className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors ${
                      form.addressType === type
                        ? "border-[#FF6B00] bg-orange-50 text-[#E85D00] dark:border-orange-500 dark:bg-orange-950/40 dark:text-orange-300"
                        : "border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AddressField
              label="Full Name"
              value={form.fullName}
              placeholder="Enter full name"
              required
              onChange={(value) => handleChange("fullName", value)}
            />

            <AddressField
              label="Phone Number"
              value={form.phone}
              placeholder="Enter phone number"
              required
              onChange={(value) => handleChange("phone", value)}
            />

            <div className="sm:col-span-2">
              <AddressField
                label="Address Line 1"
                value={form.addressLine1}
                placeholder="House no, building, street"
                required
                onChange={(value) => handleChange("addressLine1", value)}
              />
            </div>

            <div className="sm:col-span-2">
              <AddressField
                label="Address Line 2"
                value={form.addressLine2}
                placeholder="Area, colony, locality"
                onChange={(value) => handleChange("addressLine2", value)}
              />
            </div>

            <AddressField
              label="Landmark"
              value={form.landmark}
              placeholder="Nearby landmark"
              onChange={(value) => handleChange("landmark", value)}
            />

            <AddressField
              label="City"
              value={form.city}
              placeholder="Enter city"
              required
              onChange={(value) => handleChange("city", value)}
            />

            <AddressField
              label="State"
              value={form.state}
              placeholder="Enter state"
              required
              onChange={(value) => handleChange("state", value)}
            />

            <AddressField
              label="Postal Code"
              value={form.postalCode}
              placeholder="Enter PIN code"
              required
              onChange={(value) => handleChange("postalCode", value)}
            />

            <AddressField
              label="Country"
              value={form.country}
              placeholder="Enter country"
              onChange={(value) => handleChange("country", value)}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(event) =>
                handleChange("isDefault", event.target.checked)
              }
              className="h-4 w-4 accent-[#FF6B00]"
            />
            Set as default delivery address
          </label>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-gray-200 p-5 dark:border-gray-800">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>

          <Button onClick={handleSubmit} className={`gap-2 ${primaryButton}`}>
            <Save className="h-4 w-4" />
            Save Address
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddressFormModal;