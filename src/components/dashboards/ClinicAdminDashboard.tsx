import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Users, DollarSign, Calendar, ShieldCheck } from 'lucide-react';

export function ClinicAdminDashboard() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Clinic Administration</h1>
        <p className="text-muted-foreground">Overview of clinic metrics, staff, security logs, and finances</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$42,850</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">14</div>
            <p className="text-xs text-muted-foreground">4 Vets, 6 Techs, 4 Admin</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">184</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">KMS Security & Audit</CardTitle>
            <ShieldCheck className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">100% Passed</div>
            <p className="text-xs text-muted-foreground">AES-256 Envelope Encryption</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Audit Trail (Immutable Hash-Chained Logs)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm font-mono bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
            <div className="flex justify-between text-green-400 border-b border-slate-700 pb-2">
              <span>[2026-08-06 10:14:02] READ medical_record_102 by user_vet_1</span>
              <span>HASH_OK</span>
            </div>
            <div className="flex justify-between text-blue-400 border-b border-slate-700 pb-2">
              <span>[2026-08-06 09:45:11] CREATE appointment_339 by user_owner_2</span>
              <span>HASH_OK</span>
            </div>
            <div className="flex justify-between text-green-400 border-b border-slate-700 pb-2">
              <span>[2026-08-06 08:30:00] MFA_VERIFY user_vet_1 from 192.168.1.50</span>
              <span>HASH_OK</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
