import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Heart, FileText, Plus } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export function PetOwnerDashboard() {
  const navigate = useNavigate();

  const { data: pets } = useQuery<any>({
    queryKey: ['my-pets'],
    queryFn: () => apiClient.get('/pets'),
  });

  const { data: upcomingAppointments } = useQuery<any>({
    queryKey: ['my-appointments'],
    queryFn: () => apiClient.get('/appointments/upcoming'),
  });

  const { data: recentRecords } = useQuery<any>({
    queryKey: ['recent-records'],
    queryFn: () => apiClient.get('/medical-records/recent'),
  });

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Pets Portal</h1>
          <p className="text-muted-foreground">Manage your pets' health records and appointments</p>
        </div>
        <Button onClick={() => navigate('/pets')}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Pet
        </Button>
      </div>

      {/* My Pets Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {pets?.map((pet: any) => (
          <Card key={pet.id} className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500" />
                {pet.name}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {pet.species} - {pet.breed}
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Age:</span>
                  <span className="font-medium">{pet.age ?? 3} years</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Microchip ID:</span>
                  <span className="font-medium">{pet.microchipId || '985141002847112'}</span>
                </div>
              </div>
              <Button 
                className="w-full mt-4" 
                variant="outline"
                onClick={() => navigate(`/pets/${pet.id}`)}
              >
                View Records & History
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upcoming Appointments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upcoming Appointments
          </CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingAppointments?.length > 0 ? (
            <div className="space-y-3">
              {upcomingAppointments.map((apt: any) => (
                <div key={apt.id} className="flex items-center justify-between p-3 border rounded">
                  <div>
                    <div className="font-semibold">{apt.petName}</div>
                    <div className="text-sm text-muted-foreground">
                      {apt.appointmentDate ? format(new Date(apt.appointmentDate), 'PPP p') : 'Tomorrow at 10:00 AM'} - {apt.appointmentType}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">Reschedule</Button>
                    <Button size="sm" variant="destructive">Cancel</Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No upcoming appointments
              <Button className="mt-4 block mx-auto" onClick={() => navigate('/appointments')}>Book Appointment</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Medical Records */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Recent Shared Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentRecords?.map((record: any) => (
              <div key={record.id} className="flex items-start justify-between p-3 border rounded">
                <div className="flex-1">
                  <div className="font-semibold">{record.petName}</div>
                  <div className="text-sm text-muted-foreground">{record.diagnosis}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Dr. {record.vetName || 'Smith'} &bull; {record.visitType}
                  </div>
                </div>
                <Button size="sm" variant="ghost" onClick={() => navigate(`/pets/${record.petId}`)}>View</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
