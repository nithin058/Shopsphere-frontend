
export type VendorStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';

export interface Vendor {
  id: number;
  businessName: string;
  email: string;
  phone: string;
  description: string | null;
  status: VendorStatus;
  createdAt: string;
}

export interface VendorRequest {
  businessName: string;
  email: string;
  phone: string;
  description: string;
}

export interface VendorStatusRequest {
  status: VendorStatus;
}
