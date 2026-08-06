import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Calendar, FileText, Users, TrendingUp } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useNavigate } from 'react-router-dom';

export function VeterinarianDashboard() {
  const navigate = useNavigate();

  const { data: stats } = useQuery<any>({
    queryKey: ['dashboard-stats'],
    queryFn: () => apiClient.get('/dashboard/stats'),
  });

  const { data: todayAppointments } = useQuery<any>({
    queryKey: ['today-appointments'],
    queryFn: () => apiClient.get('/appointments/today'),
  });

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Veterinarian Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, Dr. {stats?.userName || 'Smith'}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.todayAppointments ?? 8}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.upcomingAppointments ?? 24} upcoming this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Patients This Week</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.weeklyPatients ?? 32}</div>
            <p className="text-xs text-muted-foreground">
              +{stats?.newPatients ?? 5} new patients
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Records Created</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.recordsCreated ?? 48}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Patient Satisfaction</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.satisfaction || '98'}%</div>
            <p className="text-xs text-muted-foreground">Based on feedback</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {todayAppointments?.map((apt: any) => (
              <div key={apt.id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="text-sm font-semibold bg-primary/10 text-primary px-3 py-1 rounded">
                    {apt.time || '09:00 AM'}
                  </div>
                  <div>
                    <div className="font-semibold text-base">{apt.petName}</div>
                    <div className="text-sm text-muted-foreground">
                      Owner: {apt.ownerName} &bull; Type: {apt.appointmentType}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => navigate(`/pets/${apt.petId || 'pet-1'}`)}
                    className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90 font-medium cursor-pointer"
                  >
                    Start Visit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
