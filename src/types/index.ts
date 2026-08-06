export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'clinic_admin' | 'veterinarian' | 'technician' | 'receptionist' | 'pet_owner';
  clinicId: string;
  mfaEnabled: boolean;
}

export interface Pet {
  id: string;
  ownerId: string;
  ownerName?: string;
  name: string;
  species: string;
  breed?: string;
  age?: number;
  dateOfBirth?: string;
  sex?: string;
  microchipId?: string;
  allergies?: string[];
  chronicConditions?: string[];
  lastVisit?: string;
}

export interface MedicalRecord {
  id: string;
  petId: string;
  petName?: string;
  vetId: string;
  vetName?: string;
  visitDate: string;
  visitType: string;
  clinicalNotes: string;
  diagnosis: string;
  treatmentPlan: string;
  isSharedWithOwner: boolean;
  prescriptions?: Prescription[];
  followUpRequired: boolean;
  followUpDate?: string;
}

export interface Prescription {
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Appointment {
  id: string;
  petId: string;
  petName?: string;
  ownerId: string;
  ownerName?: string;
  vetId?: string;
  appointmentDate: string;
  time?: string;
  duration: number;
  appointmentType: string;
  reason: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  confirmed: boolean;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  ownerId: string;
  ownerName?: string;
  petName?: string;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  lineItems: InvoiceLineItem[];
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
