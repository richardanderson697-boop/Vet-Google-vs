import { z } from 'zod';

export const medicalRecordSchema = z.object({
  petId: z.string().min(1, 'Pet is required'),
  visitDate: z.date().default(() => new Date()),
  visitType: z.enum(['Checkup', 'Emergency', 'Surgery', 'Vaccination', 'Dental', 'Diagnostic', 'Follow-up', 'Other']),
  clinicalNotes: z.string().min(10, 'Clinical notes must be at least 10 characters'),
  diagnosis: z.string().min(3, 'Diagnosis is required'),
  treatmentPlan: z.string().min(5, 'Treatment plan is required'),
  isSharedWithOwner: z.boolean().default(false),
  followUpRequired: z.boolean().default(false),
  followUpDate: z.date().optional(),
  prescriptions: z.array(z.object({
    medication: z.string(),
    dosage: z.string(),
    frequency: z.string(),
    duration: z.string(),
  })).optional(),
});

export type MedicalRecordFormValues = z.infer<typeof medicalRecordSchema>;

export const appointmentSchema = z.object({
  petId: z.string().min(1, 'Pet is required'),
  appointmentDate: z.date(),
  duration: z.number().min(15).max(240),
  appointmentType: z.enum(['Checkup', 'Emergency', 'Surgery', 'Vaccination', 'Dental', 'Consultation', 'Follow-up', 'Other']),
  reason: z.string().min(5, 'Please describe the reason for the visit'),
});

export type AppointmentFormValues = z.infer<typeof appointmentSchema>;
