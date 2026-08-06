import { apiClient } from '@/lib/api-client';
import { MedicalRecord } from '@/types';

export const medicalRecordsService = {
  async getRecordsForPet(petId: string): Promise<MedicalRecord[]> {
    return apiClient.get(`/pets/${petId}/records`);
  },

  async getRecordById(petId: string, recordId: string): Promise<MedicalRecord> {
    return apiClient.get(`/pets/${petId}/records/${recordId}`);
  },

  async createRecord(petId: string, data: Partial<MedicalRecord>): Promise<MedicalRecord> {
    return apiClient.post(`/pets/${petId}/records`, data);
  },

  async updateRecord(petId: string, recordId: string, data: Partial<MedicalRecord>): Promise<MedicalRecord> {
    return apiClient.patch(`/pets/${petId}/records/${recordId}`, data);
  },

  async shareWithOwner(petId: string, recordId: string, share: boolean): Promise<void> {
    return apiClient.post(`/pets/${petId}/records/${recordId}/share`, { share });
  },
};
