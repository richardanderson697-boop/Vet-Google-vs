import React from 'react';
import { useAuthStore } from '@/store/auth.store';
import { VeterinarianDashboard } from '@/components/dashboards/VeterinarianDashboard';
import { PetOwnerDashboard } from '@/components/dashboards/PetOwnerDashboard';
import { ClinicAdminDashboard } from '@/components/dashboards/ClinicAdminDashboard';

export function Dashboard() {
  const { user } = useAuthStore();

  if (user?.role === 'pet_owner') {
    return <PetOwnerDashboard />;
  }

  if (user?.role === 'clinic_admin') {
    return <ClinicAdminDashboard />;
  }

  return <VeterinarianDashboard />;
}
