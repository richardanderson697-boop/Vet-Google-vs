import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api-client';
import { MedicalRecordForm } from '@/components/medical-records/MedicalRecordForm';
import { AppointmentBooking } from '@/components/appointments/AppointmentBooking';
import { Calendar, FileText, Syringe, CreditCard, AlertCircle, ArrowLeft } from 'lucide-react';

export function PetDetails() {
  const { petId = 'pet-1' } = useParams();
  const navigate = useNavigate();
  const [showNewRecordForm, setShowNewRecordForm] = useState(false);

  const { data: pet } = useQuery<any>({
    queryKey: ['pet', petId],
    queryFn: () => apiClient.get(`/pets/${petId}`),
  });

  const { data: medicalRecords } = useQuery<any>({
    queryKey: ['medical-records', petId],
    queryFn: () => apiClient.get(`/pets/${petId}/records`),
  });

  const { data: appointments } = useQuery<any>({
    queryKey: ['pet-appointments', petId],
    queryFn: () => apiClient.get(`/pets/${petId}/appointments`),
  });

  if (!pet) {
    return <div className="p-8 text-center text-muted-foreground">Loading pet profile...</div>;
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/pets')}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            {pet.name}
            <Badge variant="outline" className="text-sm font-normal">
              {pet.species} &bull; {pet.breed || 'Mixed Breed'}
            </Badge>
          </h1>
          <p className="text-muted-foreground mt-1">Owner: {pet.ownerName || 'Jane Doe'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowNewRecordForm(!showNewRecordForm)}>
            {showNewRecordForm ? 'Close Form' : '+ Add Medical Record'}
          </Button>
        </div>
      </div>

      {/* Pet Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Patient Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-xs text-muted-foreground block">Age & Sex</label>
              <div className="font-semibold text-sm">{pet.age ?? 3} yrs ({pet.sex || 'Neutered Male'})</div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block">Date of Birth</label>
              <div className="font-semibold text-sm">{pet.dateOfBirth || '2023-04-12'}</div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block">Microchip ID</label>
              <div className="font-semibold text-sm font-mono">{pet.microchipId || '985141002847112'}</div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block">Last Visit</label>
              <div className="font-semibold text-sm">{pet.lastVisit || '2026-07-20'}</div>
            </div>
          </div>

          {/* Alerts */}
          {(pet.allergies?.length > 0 || pet.chronicConditions?.length > 0) && (
            <div className="mt-4 space-y-2">
              {pet.allergies?.length > 0 && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                  <span className="font-semibold text-red-900 text-xs">Allergies:</span>
                  <div className="flex gap-1 flex-wrap">
                    {pet.allergies.map((a: string) => (
                      <Badge key={a} variant="destructive" className="text-xs">{a}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Medical Record Form if toggled */}
      {showNewRecordForm && (
        <div className="my-4">
          <MedicalRecordForm petId={petId} onSuccess={() => setShowNewRecordForm(false)} />
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="records" className="w-full">
        <TabsList>
          <TabsTrigger value="records" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Medical History
          </TabsTrigger>
          <TabsTrigger value="appointments" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Appointments
          </TabsTrigger>
          <TabsTrigger value="vaccinations" className="flex items-center gap-2">
            <Syringe className="h-4 w-4" />
            Vaccinations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="records" className="space-y-4 pt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Encrypted Medical Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {medicalRecords?.map((record: any) => (
                  <div key={record.id} className="p-4 border rounded-lg space-y-2 bg-card">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-bold text-base text-slate-900">{record.diagnosis}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          Visit Date: {new Date(record.visitDate).toLocaleDateString()} &bull; Dr. {record.vetName || 'Smith'} &bull; Type: {record.visitType}
                        </div>
                      </div>
                      {record.isSharedWithOwner && (
                        <Badge variant="secondary" className="text-[11px]">Shared with Owner</Badge>
                      )}
                    </div>
                    <div className="text-sm bg-slate-50 p-3 rounded border text-slate-800">
                      <p className="font-semibold text-xs text-slate-500 uppercase tracking-wider mb-1">Clinical Notes</p>
                      {record.clinicalNotes}
                    </div>
                    <div className="text-sm bg-slate-50 p-3 rounded border text-slate-800">
                      <p className="font-semibold text-xs text-slate-500 uppercase tracking-wider mb-1">Treatment Plan</p>
                      {record.treatmentPlan}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appointments" className="pt-4 space-y-4">
          <AppointmentBooking petId={petId} />
          <Card>
            <CardHeader>
              <CardTitle>Appointment History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {appointments?.map((apt: any) => (
                  <div key={apt.id} className="p-3 border rounded flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm">{apt.appointmentType}</div>
                      <div className="text-xs text-muted-foreground">{new Date(apt.appointmentDate).toLocaleDateString()} &bull; {apt.reason}</div>
                    </div>
                    <Badge variant="outline">{apt.status}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vaccinations" className="pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Vaccination Log</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 border rounded flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-sm">Rabies 3-Year Vaccine</div>
                    <div className="text-xs text-muted-foreground">Administered: 2025-05-10 &bull; Due: 2028-05-10</div>
                  </div>
                  <Badge className="bg-green-600">Up to date</Badge>
                </div>
                <div className="p-3 border rounded flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-sm">DHPP Core Combination</div>
                    <div className="text-xs text-muted-foreground">Administered: 2026-01-15 &bull; Due: 2027-01-15</div>
                  </div>
                  <Badge className="bg-green-600">Up to date</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
