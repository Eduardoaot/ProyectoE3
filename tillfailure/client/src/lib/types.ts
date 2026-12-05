export type User = {
  id: number;
  name: string;
  email: string;
  birthDate: string;
  role: 'user' | 'trainer' | 'admin';
  createdAt: string;
};

export type ProductType = 'hardware' | 'subscription' | 'business' | 'service';

export type Product = {
  id: number;
  slug: string;
  name: string;
  shortText: string;
  longText: string | null;
  priceMxn: number;
  type: ProductType;
  badge: string | null;
  sizes: string[];
};

export type OrderItem = {
  slug: string;
  name: string;
  type: ProductType;
  size: string | null;
  quantity: number;
  unitPriceMxn: number;
};

export type Order = {
  orderNumber: string;
  status: 'SIMULATED';
  createdAt: string;
  shipping: {
    fullName: string;
    phone: string;
    street: string;
    extNumber: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
    notes: string | null;
  };
  delivery: 'standard' | 'express' | 'pickup_gym';
  paymentMethod: 'on_delivery' | 'bank_transfer' | 'at_gym';
  subtotalMxn: number;
  shippingMxn: number;
  totalMxn: number;
  items: OrderItem[];
};

export type Program = {
  id: number;
  slug: string;
  title: string;
  audience: string;
  duration: string;
  description: string;
  priceLabel: string;
};

export type Enrollment = Program & { enrolledAt: string };

export type Consents = {
  suitData: boolean;
  healthData: boolean;
  shareTrainer: boolean;
  modelImprovement: boolean;
  updatedAt: string;
};
