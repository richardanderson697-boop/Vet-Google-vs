import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiClient } from '@/lib/api-client';
import { Plus, Search, Filter } from 'lucide-react';

export function PetList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const { data: pets, isLoading } = useQuery<any>({
    queryKey: ['pets', search],
    queryFn: () => apiClient.get(`/pets?search=${encodeURIComponent(search)}`),
  });

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Patients & Pets</h1>
          <p className="text-muted-foreground">Manage pet profiles, owners, and health records</p>
        </div>
        <Button onClick={() => navigate('/pets/pet-1')}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Patient
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by pet name, owner, or microchip..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Filter className="mr-2 h-4 w-4" />
          Filters
        </Button>
      </div>

      {/* Pet Grid */}
      {isLoading ? (
        <div className="p-8 text-center text-muted-foreground">Loading patient directory...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pets?.map((pet: any) => (
            <Card 
              key={pet.id}
              className="p-4 cursor-pointer hover:shadow-md transition-shadow bg-card"
              onClick={() => navigate(`/pets/${pet.id}`)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-lg">{pet.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {pet.species} - {pet.breed || 'Mixed'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1 font-medium">
                    Owner: {pet.ownerName || 'Jane Doe'}
                  </p>
                </div>
                <div className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded font-semibold">
                  {pet.age ?? 3} yrs
                </div>
              </div>
              
              {pet.allergies?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {pet.allergies.map((allergy: string) => (
                    <span key={allergy} className="px-2 py-0.5 bg-red-100 text-red-800 text-xs rounded font-medium">
                      Allergy: {allergy}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 text-xs">
                  Medical Records
                </Button>
                <Button size="sm" variant="outline" className="flex-1 text-xs">
                  Appointments
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
