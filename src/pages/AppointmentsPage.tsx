import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api-client';
import { Calendar as CalendarIcon, Clock, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function AppointmentsPage() {
  const navigate = useNavigate();

  const { data: appointments } = useQuery<any>({
    queryKey: ['appointments-list'],
    queryFn: () => apiClient.get('/appointments/upcoming'),
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Appointments</h1>
          <p className="text-muted-foreground">Manage and schedule patient visits</p>
        </div>
        <Button onClick={() => navigate('/pets/pet-1')}>
          <Plus className="mr-2 h-4 w-4" />
          Schedule Visit
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Scheduled Visits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {appointments?.map((apt: any) => (
              <div key={apt.id} className="p-4 border rounded-lg flex items-center justify-between bg-card hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <CalendarIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base">{apt.petName}</h3>
                    <p className="text-xs text-muted-foreground">
                      Owner: {apt.ownerName} &bull; Type: {apt.appointmentType}
                    </p>
                    <p className="text-sm font-medium text-slate-700 mt-1">
                      Reason: {apt.reason}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge variant="outline" className="text-xs">
                    {apt.time || '10:00 AM'}
                  </Badge>
                  <Button size="sm" onClick={() => navigate(`/pets/${apt.petId || 'pet-1'}`)}>
                    View Patient
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
