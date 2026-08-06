import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // In-Memory Database
  const mockUsers = [
    {
      id: 'user-vet-1',
      email: 'dr.smith@vetclinic.com',
      firstName: 'Sarah',
      lastName: 'Smith',
      role: 'veterinarian',
      clinicId: 'clinic-1',
      mfaEnabled: true,
    },
    {
      id: 'user-owner-1',
      email: 'owner@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      role: 'pet_owner',
      clinicId: 'clinic-1',
      mfaEnabled: false,
    },
    {
      id: 'user-admin-1',
      email: 'admin@vetclinic.com',
      firstName: 'Alex',
      lastName: 'Admin',
      role: 'clinic_admin',
      clinicId: 'clinic-1',
      mfaEnabled: true,
    },
  ];

  const mockPets = [
    {
      id: 'pet-1',
      ownerId: 'user-owner-1',
      ownerName: 'Jane Doe',
      name: 'Max',
      species: 'Dog',
      breed: 'Golden Retriever',
      age: 4,
      dateOfBirth: '2022-03-15',
      sex: 'Neutered Male',
      microchipId: '985141002847112',
      allergies: ['Penicillin', 'Chicken Protein'],
      chronicConditions: ['Mild Hip Dysplasia'],
      lastVisit: '2026-07-20',
    },
    {
      id: 'pet-2',
      ownerId: 'user-owner-1',
      ownerName: 'Jane Doe',
      name: 'Whiskers',
      species: 'Cat',
      breed: 'Siamese',
      age: 2,
      dateOfBirth: '2024-05-10',
      sex: 'Spayed Female',
      microchipId: '985141002847998',
      allergies: [],
      chronicConditions: [],
      lastVisit: '2026-06-12',
    },
    {
      id: 'pet-3',
      ownerId: 'user-owner-2',
      ownerName: 'Robert Vance',
      name: 'Buddy',
      species: 'Dog',
      breed: 'Beagle',
      age: 5,
      dateOfBirth: '2021-08-01',
      sex: 'Neutered Male',
      microchipId: '985141002847551',
      allergies: ['Bee Stings'],
      chronicConditions: [],
      lastVisit: '2026-08-01',
    },
  ];

  const mockRecords: Record<string, any[]> = {
    'pet-1': [
      {
        id: 'rec-101',
        petId: 'pet-1',
        petName: 'Max',
        vetId: 'user-vet-1',
        vetName: 'Sarah Smith',
        visitDate: '2026-07-20',
        visitType: 'Checkup',
        clinicalNotes: 'Patient presented for annual wellness exam. Bright, alert, and responsive. Heart and lungs clear. Abdominal palpation normal. Dental grade 1 calculus.',
        diagnosis: 'Healthy adult canine - Routine Wellness Check',
        treatmentPlan: 'Recommended dental prophylaxis in 6 months. Continue flea/tick preventative.',
        isSharedWithOwner: true,
        followUpRequired: false,
      },
      {
        id: 'rec-100',
        petId: 'pet-1',
        petName: 'Max',
        vetId: 'user-vet-1',
        vetName: 'Sarah Smith',
        visitDate: '2026-02-14',
        visitType: 'Vaccination',
        clinicalNotes: 'Administered annual DHPP booster and Rabies vaccine. Patient tolerated well.',
        diagnosis: 'Routine Vaccination',
        treatmentPlan: 'Monitor injection site for 24 hours.',
        isSharedWithOwner: true,
        followUpRequired: false,
      },
    ],
  };

  const mockAppointments = [
    {
      id: 'apt-301',
      petId: 'pet-1',
      petName: 'Max',
      ownerId: 'user-owner-1',
      ownerName: 'Jane Doe',
      appointmentDate: '2026-08-07T10:00:00Z',
      time: '10:00 AM',
      duration: 30,
      appointmentType: 'Dental Follow-up',
      reason: 'Routine dental evaluation and cleaning check',
      status: 'scheduled',
      confirmed: true,
    },
    {
      id: 'apt-302',
      petId: 'pet-2',
      petName: 'Whiskers',
      ownerId: 'user-owner-1',
      ownerName: 'Jane Doe',
      appointmentDate: '2026-08-07T11:30:00Z',
      time: '11:30 AM',
      duration: 30,
      appointmentType: 'Vaccination',
      reason: 'Annual booster shots',
      status: 'scheduled',
      confirmed: true,
    },
    {
      id: 'apt-303',
      petId: 'pet-3',
      petName: 'Buddy',
      ownerId: 'user-owner-2',
      ownerName: 'Robert Vance',
      appointmentDate: '2026-08-08T02:00:00Z',
      time: '02:00 PM',
      duration: 45,
      appointmentType: 'Checkup',
      reason: 'Mild limping after park visit',
      status: 'scheduled',
      confirmed: true,
    },
  ];

  const mockInvoices = [
    {
      id: 'inv-501',
      invoiceNumber: 'INV-2026-001',
      ownerId: 'user-owner-1',
      ownerName: 'Jane Doe',
      petName: 'Max',
      issueDate: '2026-07-20',
      dueDate: '2026-08-20',
      subtotal: 18000,
      tax: 1500,
      total: 19500,
      status: 'sent',
      lineItems: [
        { description: 'Annual Canine Wellness Exam', quantity: 1, unitPrice: 12000, total: 12000 },
        { description: 'Heartworm Blood Test', quantity: 1, unitPrice: 6000, total: 6000 },
      ],
    },
    {
      id: 'inv-502',
      invoiceNumber: 'INV-2026-002',
      ownerId: 'user-owner-2',
      ownerName: 'Robert Vance',
      petName: 'Buddy',
      issueDate: '2026-08-01',
      dueDate: '2026-08-15',
      subtotal: 9500,
      tax: 800,
      total: 10300,
      status: 'paid',
      lineItems: [
        { description: 'Ear Cytology & Medication', quantity: 1, unitPrice: 9500, total: 9500 },
      ],
    },
  ];

  // API ROUTE HANDLERS
  const apiRouter = express.Router();

  // Auth routes
  apiRouter.post('/auth/login', (req, res) => {
    const { email } = req.body;
    const user = mockUsers.find((u) => u.email.toLowerCase() === (email || '').toLowerCase()) || mockUsers[0];

    if (user.mfaEnabled) {
      return res.json({ requiresMFA: true, email: user.email });
    }

    res.json({
      user,
      tokens: {
        accessToken: 'mock_access_token_jwt_sample',
        refreshToken: 'mock_refresh_token_sample',
      },
      requiresMFA: false,
    });
  });

  apiRouter.post('/auth/mfa/verify', (req, res) => {
    const { email } = req.body;
    const user = mockUsers.find((u) => u.email.toLowerCase() === (email || '').toLowerCase()) || mockUsers[0];

    res.json({
      user,
      tokens: {
        accessToken: 'mock_access_token_jwt_sample',
        refreshToken: 'mock_refresh_token_sample',
      },
    });
  });

  apiRouter.post('/auth/refresh', (req, res) => {
    res.json({
      accessToken: 'mock_access_token_jwt_refreshed',
      refreshToken: 'mock_refresh_token_new',
    });
  });

  apiRouter.post('/auth/logout', (req, res) => {
    res.json({ success: true });
  });

  // Dashboard Stats
  apiRouter.get('/dashboard/stats', (req, res) => {
    res.json({
      userName: 'Smith',
      todayAppointments: mockAppointments.length,
      upcomingAppointments: 18,
      weeklyPatients: 32,
      newPatients: 5,
      recordsCreated: 48,
      satisfaction: 98,
    });
  });

  // Pets routes
  apiRouter.get('/pets', (req, res) => {
    const search = ((req.query.search as string) || '').toLowerCase();
    let result = mockPets;
    if (search) {
      result = mockPets.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.ownerName.toLowerCase().includes(search) ||
          p.microchipId.includes(search) ||
          p.species.toLowerCase().includes(search)
      );
    }
    res.json(result);
  });

  apiRouter.get('/pets/:id', (req, res) => {
    const pet = mockPets.find((p) => p.id === req.params.id) || mockPets[0];
    res.json(pet);
  });

  // Medical Records routes
  apiRouter.get('/pets/:id/records', (req, res) => {
    const records = mockRecords[req.params.id] || mockRecords['pet-1'] || [];
    res.json(records);
  });

  apiRouter.get('/medical-records/recent', (req, res) => {
    const allRecords = Object.values(mockRecords).flat();
    res.json(allRecords);
  });

  apiRouter.post('/pets/:id/records', (req, res) => {
    const petId = req.params.id;
    const pet = mockPets.find((p) => p.id === petId);
    const newRecord = {
      id: `rec-${Date.now()}`,
      petId,
      petName: pet?.name || 'Max',
      vetId: 'user-vet-1',
      vetName: 'Sarah Smith',
      visitDate: req.body.visitDate || new Date().toISOString(),
      visitType: req.body.visitType || 'Checkup',
      clinicalNotes: req.body.clinicalNotes,
      diagnosis: req.body.diagnosis,
      treatmentPlan: req.body.treatmentPlan,
      isSharedWithOwner: req.body.isSharedWithOwner || false,
      followUpRequired: req.body.followUpRequired || false,
    };

    if (!mockRecords[petId]) {
      mockRecords[petId] = [];
    }
    mockRecords[petId].unshift(newRecord);
    res.json(newRecord);
  });

  // Appointments routes
  apiRouter.get('/appointments/today', (req, res) => {
    res.json(mockAppointments);
  });

  apiRouter.get('/appointments/upcoming', (req, res) => {
    res.json(mockAppointments);
  });

  apiRouter.get('/pets/:id/appointments', (req, res) => {
    const petApts = mockAppointments.filter((a) => a.petId === req.params.id);
    res.json(petApts.length ? petApts : mockAppointments);
  });

  apiRouter.post('/appointments', (req, res) => {
    const newApt = {
      id: `apt-${Date.now()}`,
      petId: req.body.petId || 'pet-1',
      petName: 'Max',
      ownerId: 'user-owner-1',
      ownerName: 'Jane Doe',
      appointmentDate: req.body.appointmentDate || new Date().toISOString(),
      duration: req.body.duration || 30,
      appointmentType: req.body.appointmentType || 'Checkup',
      reason: req.body.reason || 'Routine visit',
      status: 'scheduled',
      confirmed: true,
    };
    mockAppointments.unshift(newApt);
    res.json(newApt);
  });

  // Billing routes
  apiRouter.get('/billing/invoices', (req, res) => {
    res.json(mockInvoices);
  });

  apiRouter.post('/payments/intent', (req, res) => {
    res.json({
      client_secret: 'pi_mock_secret_key_stripe_12345',
      status: 'requires_payment_method',
    });
  });

  app.use('/api/v1', apiRouter);

  // Vite Middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
