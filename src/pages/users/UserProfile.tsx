
import { useRef, useState } from "react";
import useAuth from "@/auth/store";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Home,
  BriefcaseBusiness,
  MapPinned,
  ShoppingBag,
  PackageCheck,
  Clock3,
  XCircle,
  LockKeyhole,
  ShieldCheck,
  Camera,
  Star,
  ChevronRight,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type AddressType = "Home" | "Work" | "Other";

interface Address {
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

interface Profile {
  name: string;
  email: string;
  phone: string;
}

const emptyAddress: Address = {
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

const primaryButton =
  "bg-[#FF6B00] text-white hover:bg-[#E85D00]";

const inputClass =
  "h-11 border-gray-200 bg-gray-50 focus-visible:ring-[#FF6B00] dark:border-gray-700 dark:bg-gray-950 dark:text-white";

const getInitials = (name?: string | null) => {
  if (!name) return "U";

  return name
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const getAddressIcon = (type: AddressType) => {
  if (type === "Home") return Home;
  if (type === "Work") return BriefcaseBusiness;
  return MapPin;
};

/* Reusable profile input - defined outside main component */
interface ProfileFieldProps {
  label: string;
  value: string;
  icon: React.ElementType;
  placeholder?: string;
  type?: string;
  readOnly?: boolean;
  onChange: (value: string) => void;
}

const ProfileField = ({
  label,
  value,
  icon: Icon,
  placeholder,
  type = "text",
  readOnly = false,
  onChange,
}: ProfileFieldProps) => (
  <div className="space-y-2">
    <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}
    </Label>

    <div className="relative">
      <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

      <Input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`${inputClass} pl-10`}
      />
    </div>
  </div>
);

/* Reusable address input - defined outside main component */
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

const UserProfile = () => {
  const user = useAuth((state) => state.user);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(
    null
  );

  const [profile, setProfile] = useState<Profile>({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
  });

  const [profileImage, setProfileImage] = useState<string>(
    user?.image || ""
  );

  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(
    null
  );

  const [addresses, setAddresses] = useState<Address[]>([]);

  const [addressForm, setAddressForm] = useState<Address>(emptyAddress);

  const provider = user?.provider || "LOCAL";
  const isLocalAccount = provider === "LOCAL";

  const handleProfileChange = (
    field: keyof Profile,
    value: string
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  /* Image selection and preview */
  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    setProfileImage((previous) => {
      if (previous.startsWith("blob:")) {
        URL.revokeObjectURL(previous);
      }

      return previewUrl;
    });

    setSelectedImageFile(file);
  };

  const handleSaveProfile = async () => {
    try {
      /*
       * TODO: Connect your backend update profile API here.
       *
       * selectedImageFile contains the selected image.
       * profile contains name, email and phone.
       *
       * Use FormData when your backend supports multipart upload.
       */

      console.log("Profile data:", profile);
      console.log("Selected image:", selectedImageFile);

      alert(
        "Profile preview updated. Connect the profile API to save changes permanently."
      );

      setIsEditing(false);
    } catch (error) {
      console.error("Profile update failed:", error);
      alert("Unable to update profile.");
    }
  };

  const handleCancelProfile = () => {
    setProfile({
      name: user?.name || "",
      email: user?.email || "",
      phone: "",
    });

    if (profileImage.startsWith("blob:")) {
      URL.revokeObjectURL(profileImage);
    }

    setProfileImage(user?.image || "");
    setSelectedImageFile(null);
    setIsEditing(false);
  };

  /* Address functions */
  const openAddAddress = () => {
    setEditingAddressId(null);

    setAddressForm({
      ...emptyAddress,
      fullName: profile.name,
      phone: profile.phone,
      isDefault: addresses.length === 0,
    });

    setShowAddressForm(true);
  };

  const openEditAddress = (address: Address) => {
    setEditingAddressId(address.id);
    setAddressForm({ ...address });
    setShowAddressForm(true);
  };

  const handleAddressChange = (
    field: keyof Address,
    value: string | boolean
  ) => {
    setAddressForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSaveAddress = () => {
    const requiredFields = [
      addressForm.fullName,
      addressForm.phone,
      addressForm.addressLine1,
      addressForm.city,
      addressForm.state,
      addressForm.postalCode,
    ];

    if (requiredFields.some((field) => !field.trim())) {
      alert("Please fill all required address fields.");
      return;
    }

    let updatedAddresses: Address[];

    if (editingAddressId) {
      updatedAddresses = addresses.map((address) =>
        address.id === editingAddressId
          ? { ...addressForm, id: editingAddressId }
          : address
      );
    } else {
      const newAddress = {
        ...addressForm,
        id: crypto.randomUUID(),
      };

      updatedAddresses = [...addresses, newAddress];
    }

    const currentId =
      editingAddressId || updatedAddresses[updatedAddresses.length - 1].id;

    if (addressForm.isDefault) {
      updatedAddresses = updatedAddresses.map((address) => ({
        ...address,
        isDefault: address.id === currentId,
      }));
    } else if (!updatedAddresses.some((address) => address.isDefault)) {
      updatedAddresses[0] = {
        ...updatedAddresses[0],
        isDefault: true,
      };
    }

    setAddresses(updatedAddresses);
    setShowAddressForm(false);
    setEditingAddressId(null);
    setAddressForm(emptyAddress);
  };

  const handleDeleteAddress = (id: string) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    let updatedAddresses = addresses.filter(
      (address) => address.id !== id
    );

    if (
      updatedAddresses.length > 0 &&
      !updatedAddresses.some((address) => address.isDefault)
    ) {
      updatedAddresses = updatedAddresses.map((address, index) => ({
        ...address,
        isDefault: index === 0,
      }));
    }

    setAddresses(updatedAddresses);
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses((previous) =>
      previous.map((address) => ({
        ...address,
        isDefault: address.id === id,
      }))
    );
  };

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#F8F9FA] text-[#151C2E] transition-colors dark:bg-gray-950 dark:text-white">
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">

        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold">My Account</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage your profile, addresses and shopping activity.
            </p>
          </div>

          {!isEditing && (
            <Button
              onClick={() => setIsEditing(true)}
              className={`gap-2 rounded-xl ${primaryButton}`}
            >
              <Pencil className="h-4 w-4" />
              Edit Profile
            </Button>
          )}
        </div>

        {/* Profile Overview */}
        <Card className="rounded-2xl border-gray-200 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-5 sm:flex-row">

              <div className="relative">
                <Avatar className="h-24 w-24 border-4 border-white shadow-md dark:border-gray-800">
                  <AvatarImage
                    src={profileImage}
                    alt={profile.name || "Profile"}
                    className="object-cover"
                  />

                  <AvatarFallback className="bg-gradient-to-br from-[#FF6B00] to-[#FF3155] text-2xl font-bold text-white">
                    {getInitials(profile.name)}
                  </AvatarFallback>
                </Avatar>

                {isEditing && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      className="hidden"
                      onChange={handleImageChange}
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Change profile picture"
                      className="absolute bottom-0 right-0 rounded-full bg-[#FF6B00] p-2 text-white shadow-md transition hover:bg-[#E85D00]"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-xl font-bold">
                  {profile.name || "Your Name"}
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {profile.email}
                </p>

                <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                  <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-[#E85D00] dark:bg-orange-950 dark:text-orange-300">
                    {provider} Account
                  </span>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-950 dark:text-green-300">
                    <ShieldCheck className="mr-1 inline h-3.5 w-3.5" />
                    Active Account
                  </span>
                </div>
              </div>

              <div className="grid w-full grid-cols-2 gap-3 sm:w-64">
                <div className="rounded-xl bg-orange-50 p-4 text-center dark:bg-orange-950/30">
                  <ShoppingBag className="mx-auto h-5 w-5 text-[#FF6B00]" />
                  <p className="mt-2 text-xl font-bold">0</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Total Orders
                  </p>
                </div>

                <div className="rounded-xl bg-orange-50 p-4 text-center dark:bg-orange-950/30">
                  <MapPin className="mx-auto h-5 w-5 text-[#FF6B00]" />
                  <p className="mt-2 text-xl font-bold">
                    {addresses.length}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Addresses
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card className="rounded-2xl border-gray-200 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-orange-100 p-2.5 dark:bg-orange-950">
                <UserRound className="h-5 w-5 text-[#FF6B00]" />
              </div>

              <div>
                <CardTitle className="text-base">
                  Personal Information
                </CardTitle>
                <CardDescription>
                  Manage your personal and contact details.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="grid gap-5 sm:grid-cols-2">
            <ProfileField
              label="Full Name"
              value={profile.name}
              icon={UserRound}
              placeholder="Enter your full name"
              readOnly={!isEditing}
              onChange={(value) => handleProfileChange("name", value)}
            />

            <ProfileField
              label="Email Address"
              value={profile.email}
              icon={Mail}
              placeholder="Your email address"
              type="email"
              readOnly
              onChange={() => undefined}
            />

            <ProfileField
              label="Phone Number"
              value={profile.phone}
              icon={Phone}
              placeholder="Enter phone number"
              type="tel"
              readOnly={!isEditing}
              onChange={(value) => handleProfileChange("phone", value)}
            />

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Account Provider
              </Label>

              <div className="flex h-11 items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 text-sm dark:border-gray-700 dark:bg-gray-950">
                <ShieldCheck className="h-4 w-4 text-[#FF6B00]" />
                {provider}
                <span className="ml-auto text-xs text-gray-500">
                  Connected
                </span>
              </div>
            </div>

            {isEditing && (
              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button
                  variant="outline"
                  onClick={handleCancelProfile}
                >
                  Cancel
                </Button>

                <Button
                  onClick={handleSaveProfile}
                  className={primaryButton}
                >
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Addresses */}
        <Card className="rounded-2xl border-gray-200 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <CardHeader>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-100 p-2.5 dark:bg-orange-950">
                  <MapPinned className="h-5 w-5 text-[#FF6B00]" />
                </div>

                <div>
                  <CardTitle className="text-base">My Addresses</CardTitle>
                  <CardDescription>
                    Manage your delivery addresses.
                  </CardDescription>
                </div>
              </div>

              <Button
                onClick={openAddAddress}
                className={`gap-2 rounded-xl ${primaryButton}`}
              >
                <Plus className="h-4 w-4" />
                Add Address
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            {addresses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 py-10 text-center dark:border-gray-700">
                <MapPin className="mx-auto h-10 w-10 text-gray-400" />

                <h3 className="mt-3 font-semibold">
                  No addresses added
                </h3>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Add an address for faster checkout.
                </p>

                <Button
                  onClick={openAddAddress}
                  variant="outline"
                  className="mt-4 gap-2 border-orange-200 text-[#E85D00] hover:bg-orange-50 dark:border-orange-900 dark:hover:bg-orange-950"
                >
                  <Plus className="h-4 w-4" />
                  Add Your First Address
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {addresses.map((address) => {
                  const AddressIcon = getAddressIcon(address.addressType);

                  return (
                    <div
                      key={address.id}
                      className={`rounded-xl border p-4 ${address.isDefault
                          ? "border-[#FF6B00] bg-orange-50/50 dark:border-orange-500 dark:bg-orange-950/20"
                          : "border-gray-200 dark:border-gray-700"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <div className="rounded-lg bg-orange-100 p-2 dark:bg-orange-950">
                            <AddressIcon className="h-4 w-4 text-[#FF6B00]" />
                          </div>

                          <div>
                            <p className="text-sm font-semibold">
                              {address.addressType} Address
                            </p>

                            {address.isDefault && (
                              <span className="text-xs font-medium text-[#FF6B00]">
                                Default Address
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEditAddress(address)}
                            aria-label="Edit address"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-red-500 hover:text-red-600"
                            onClick={() => handleDeleteAddress(address.id)}
                            aria-label="Delete address"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <Separator className="my-3 dark:bg-gray-700" />

                      <div className="space-y-1 text-sm">
                        <p className="font-semibold">{address.fullName}</p>
                        <p className="text-gray-600 dark:text-gray-400">
                          {address.phone}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400">
                          {address.addressLine1}
                          {address.addressLine2 && `, ${address.addressLine2}`}
                        </p>

                        {address.landmark && (
                          <p className="text-gray-600 dark:text-gray-400">
                            Landmark: {address.landmark}
                          </p>
                        )}

                        <p className="text-gray-600 dark:text-gray-400">
                          {address.city}, {address.state} - {address.postalCode}
                        </p>

                        <p className="text-gray-600 dark:text-gray-400">
                          {address.country}
                        </p>
                      </div>

                      {!address.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-4 gap-2 border-orange-200 text-[#E85D00] hover:bg-orange-50 dark:border-orange-900 dark:hover:bg-orange-950"
                          onClick={() => handleSetDefaultAddress(address.id)}
                        >
                          <Star className="h-3.5 w-3.5" />
                          Set as Default
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Orders */}
        <Card className="rounded-2xl border-gray-200 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-100 p-2.5 dark:bg-orange-950">
                  <ShoppingBag className="h-5 w-5 text-[#FF6B00]" />
                </div>

                <div>
                  <CardTitle className="text-base">My Orders</CardTitle>
                  <CardDescription>
                    Track and manage your purchases.
                  </CardDescription>
                </div>
              </div>

              <Button
                variant="ghost"
                className="text-[#FF6B00] hover:bg-orange-50 dark:hover:bg-orange-950"
              >
                View All
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Total Orders",
                  value: "0",
                  icon: ShoppingBag,
                  color: "text-[#FF6B00]",
                },
                {
                  title: "Pending",
                  value: "0",
                  icon: Clock3,
                  color: "text-amber-600",
                },
                {
                  title: "Delivered",
                  value: "0",
                  icon: PackageCheck,
                  color: "text-green-600",
                },
                {
                  title: "Cancelled",
                  value: "0",
                  icon: XCircle,
                  color: "text-red-600",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-gray-200 p-4 dark:border-gray-700"
                  >
                    <Icon className={`h-5 w-5 ${item.color}`} />
                    <p className="mt-3 text-2xl font-bold">{item.value}</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {item.title}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl border border-dashed border-gray-300 py-8 text-center dark:border-gray-700">
              <PackageCheck className="mx-auto h-9 w-9 text-gray-400" />
              <p className="mt-3 text-sm font-semibold">No orders yet</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Your recent orders will appear here.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="rounded-2xl border-gray-200 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-orange-100 p-2.5 dark:bg-orange-950">
                <LockKeyhole className="h-5 w-5 text-[#FF6B00]" />
              </div>

              <div>
                <CardTitle className="text-base">Account Security</CardTitle>
                <CardDescription>
                  Manage your account security and login method.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center dark:border-gray-700">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-[#FF6B00]" />

                <div>
                  <p className="text-sm font-semibold">Login Provider</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Your account is connected using {provider}.
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-950 dark:text-green-300">
                Connected
              </span>
            </div>

            {isLocalAccount ? (
              <Button
                variant="outline"
                className="h-11 w-full justify-start gap-3 hover:border-[#FF6B00] hover:text-[#FF6B00]"
              >
                <LockKeyhole className="h-4 w-4" />
                Change Password
                <ChevronRight className="ml-auto h-4 w-4" />
              </Button>
            ) : (
              <div className="rounded-xl bg-orange-50 p-4 text-sm text-[#9A4500] dark:bg-orange-950/40 dark:text-orange-300">
                Your password is managed by {provider}. Manage your login
                credentials through your connected account.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Address Modal */}
        {showAddressForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">

              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <div>
                  <h2 className="text-lg font-bold">
                    {editingAddressId ? "Edit Address" : "Add New Address"}
                  </h2>

                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Enter your delivery address details.
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowAddressForm(false)}
                  aria-label="Close address form"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="space-y-5 p-5">
                <div className="space-y-2">
                  <Label>Address Type</Label>

                  <div className="grid grid-cols-3 gap-3">
                    {(["Home", "Work", "Other"] as AddressType[]).map(
                      (type) => {
                        const Icon = getAddressIcon(type);

                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() =>
                              handleAddressChange("addressType", type)
                            }
                            className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors ${addressForm.addressType === type
                                ? "border-[#FF6B00] bg-orange-50 text-[#E85D00] dark:border-orange-500 dark:bg-orange-950/40 dark:text-orange-300"
                                : "border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                              }`}
                          >
                            <Icon className="h-4 w-4" />
                            {type}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <AddressField
                    label="Full Name"
                    value={addressForm.fullName}
                    placeholder="Enter full name"
                    required
                    onChange={(value) =>
                      handleAddressChange("fullName", value)
                    }
                  />

                  <AddressField
                    label="Phone Number"
                    value={addressForm.phone}
                    placeholder="Enter phone number"
                    required
                    onChange={(value) =>
                      handleAddressChange("phone", value)
                    }
                  />

                  <div className="sm:col-span-2">
                    <AddressField
                      label="Address Line 1"
                      value={addressForm.addressLine1}
                      placeholder="House no, building, street"
                      required
                      onChange={(value) =>
                        handleAddressChange("addressLine1", value)
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <AddressField
                      label="Address Line 2"
                      value={addressForm.addressLine2}
                      placeholder="Area, colony, locality"
                      onChange={(value) =>
                        handleAddressChange("addressLine2", value)
                      }
                    />
                  </div>

                  <AddressField
                    label="Landmark"
                    value={addressForm.landmark}
                    placeholder="Nearby landmark"
                    onChange={(value) =>
                      handleAddressChange("landmark", value)
                    }
                  />

                  <AddressField
                    label="City"
                    value={addressForm.city}
                    placeholder="Enter city"
                    required
                    onChange={(value) =>
                      handleAddressChange("city", value)
                    }
                  />

                  <AddressField
                    label="State"
                    value={addressForm.state}
                    placeholder="Enter state"
                    required
                    onChange={(value) =>
                      handleAddressChange("state", value)
                    }
                  />

                  <AddressField
                    label="Postal Code"
                    value={addressForm.postalCode}
                    placeholder="Enter PIN code"
                    required
                    onChange={(value) =>
                      handleAddressChange("postalCode", value)
                    }
                  />

                  <AddressField
                    label="Country"
                    value={addressForm.country}
                    placeholder="Enter country"
                    onChange={(value) =>
                      handleAddressChange("country", value)
                    }
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={addressForm.isDefault}
                    onChange={(event) =>
                      handleAddressChange("isDefault", event.target.checked)
                    }
                    className="h-4 w-4 accent-[#FF6B00]"
                  />
                  Set as default delivery address
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-200 p-5 dark:border-gray-800">
                <Button
                  variant="outline"
                  onClick={() => setShowAddressForm(false)}
                >
                  Cancel
                </Button>

                <Button
                  onClick={handleSaveAddress}
                  className={`gap-2 ${primaryButton}`}
                >
                  <Save className="h-4 w-4" />
                  Save Address
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default UserProfile;
