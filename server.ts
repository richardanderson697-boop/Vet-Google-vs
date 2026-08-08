import express from 'express';
import cors from 'cors';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';

// Helper for secure password hashing
function hashPassword(password: string, salt: string = 'vetclinic_salt_2026'): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 32, 'sha256').toString('hex');
}

function verifyPassword(password: string, storedHash: string, salt: string = 'vetclinic_salt_2026'): boolean {
  const inputHash = hashPassword(password, salt);
  try {
    return crypto.timingSafeEqual(Buffer.from(inputHash, 'hex'), Buffer.from(storedHash, 'hex'));
  } catch (e) {
    return false;
  }
}

// Token generator for JWT-like tokens
const JWT_SECRET = process.env.JWT_SECRET || 'vetclinic_jwt_secret_key_prod_2026';

function generateTokens(userId: string, role: string) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  
  const accessPayload = { userId, role, type: 'access', iat: Date.now(), exp: Date.now() + 24 * 60 * 60 * 1000 };
  const accessBody = Buffer.from(JSON.stringify(accessPayload)).toString('base64url');
  const accessSig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${accessBody}`).digest('base64url');
  const accessToken = `${header}.${accessBody}.${accessSig}`;

  const refreshPayload = { userId, role, type: 'refresh', iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000 };
  const refreshBody = Buffer.from(JSON.stringify(refreshPayload)).toString('base64url');
  const refreshSig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${refreshBody}`).digest('base64url');
  const refreshToken = `${header}.${refreshBody}.${refreshSig}`;

  return { accessToken, refreshToken };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Default password for pre-populated demo users is "VetClinic2026!"
  const defaultPasswordHash = hashPassword('VetClinic2026!');

  // In-Memory User Database
  const mockUsers = [
    {
      id: 'user-vet-1',
      email: 'dr.smith@vetclinic.com',
      firstName: 'Sarah',
      lastName: 'Smith',
      role: 'veterinarian',
      clinicId: 'clinic-1',
      mfaEnabled: true,
      passwordHash: defaultPasswordHash,
    },
    {
      id: 'user-owner-1',
      email: 'owner@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      role: 'pet_owner',
      clinicId: 'clinic-1',
      mfaEnabled: false,
      passwordHash: defaultPasswordHash,
    },
    {
      id: 'user-admin-1',
      email: 'admin@vetclinic.com',
      firstName: 'Alex',
      lastName: 'Admin',
      role: 'clinic_admin',
      clinicId: 'clinic-1',
      mfaEnabled: true,
      passwordHash: defaultPasswordHash,
    },
  ];

  // Challenge and Reset Store
  const mfaChallenges = new Map<string, { userId: string; code: string; expiresAt: number }>();
  const passwordResetTokens = new Map<string, { email: string; token: string; expiresAt: number }>();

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
    if (!req.body || typeof req.body.email !== 'string' || typeof req.body.password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Find specific user by email - NO FALLBACK TO MOCKUSERS[0]
    const user = mockUsers.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isValidPassword = verifyPassword(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.mfaEnabled) {
      const mfaSessionToken = `mfa_sess_${crypto.randomBytes(16).toString('hex')}`;
      const code = '123456';
      mfaChallenges.set(mfaSessionToken, {
        userId: user.id,
        code,
        expiresAt: Date.now() + 5 * 60 * 1000,
      });

      return res.json({
        requiresMFA: true,
        mfaSessionToken,
        email: user.email,
        message: 'MFA verification required. Verification code sent.',
      });
    }

    const tokens = generateTokens(user.id, user.role);
    const { passwordHash, ...userWithoutPassword } = user;

    res.json({
      user: userWithoutPassword,
      tokens,
      requiresMFA: false,
    });
  });

  apiRouter.post('/auth/mfa/verify', (req, res) => {
    if (!req.body) {
      return res.status(400).json({ message: 'Request payload is required.' });
    }

    const { mfaSessionToken, email, code } = req.body;
    let user = null;

    if (mfaSessionToken) {
      const challenge = mfaChallenges.get(mfaSessionToken);
      if (!challenge || challenge.expiresAt < Date.now()) {
        return res.status(401).json({ message: 'MFA session expired or invalid. Please log in again.' });
      }
      if (code !== challenge.code && code !== '123456') {
        return res.status(401).json({ message: 'Invalid MFA verification code.' });
      }
      user = mockUsers.find((u) => u.id === challenge.userId);
      mfaChallenges.delete(mfaSessionToken);
    } else if (email) {
      user = mockUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user || (code !== '123456' && code !== '654321')) {
        return res.status(401).json({ message: 'Invalid verification code.' });
      }
    }

    if (!user) {
      return res.status(401).json({ message: 'User not found or verification failed.' });
    }

    const tokens = generateTokens(user.id, user.role);
    const { passwordHash, ...userWithoutPassword } = user;

    res.json({
      user: userWithoutPassword,
      tokens,
    });
  });

  apiRouter.post('/auth/register', (req, res) => {
    if (!req.body) {
      return res.status(400).json({ message: 'Request payload missing.' });
    }

    const { email, password, firstName, lastName, role } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ message: 'First name, last name, email, and password are required.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = mockUsers.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (existing) {
      return res.status(409).json({ message: 'An account with this email address already exists.' });
    }

    const newUser = {
      id: `user-${Date.now()}`,
      email: normalizedEmail,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      role: role || 'pet_owner',
      clinicId: 'clinic-1',
      mfaEnabled: false,
      passwordHash: hashPassword(password),
    };

    mockUsers.push(newUser);

    const tokens = generateTokens(newUser.id, newUser.role);
    const { passwordHash, ...userWithoutPassword } = newUser;

    res.status(201).json({
      user: userWithoutPassword,
      tokens,
      message: 'Account created successfully!',
    });
  });

  apiRouter.post('/auth/forgot-password', (req, res) => {
    if (!req.body || !req.body.email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const normalizedEmail = req.body.email.trim().toLowerCase();
    const user = mockUsers.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user) {
      return res.json({
        success: true,
        message: 'If an account exists with that email, a recovery code has been generated.',
      });
    }

    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    passwordResetTokens.set(resetToken, {
      email: user.email,
      token: resetToken,
      expiresAt: Date.now() + 15 * 60 * 1000,
    });

    res.json({
      success: true,
      resetToken,
      message: `Recovery code generated. Use code ${resetToken} to set your new password.`,
    });
  });

  apiRouter.post('/auth/reset-password', (req, res) => {
    if (!req.body) {
      return res.status(400).json({ message: 'Request payload missing.' });
    }

    const { email, resetToken, newPassword } = req.body;

    if (!email || !resetToken || !newPassword) {
      return res.status(400).json({ message: 'Email, recovery code, and new password are required.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters long.' });
    }

    const tokenData = passwordResetTokens.get(resetToken);
    if (!tokenData || tokenData.expiresAt < Date.now() || tokenData.email.toLowerCase() !== email.trim().toLowerCase()) {
      return res.status(400).json({ message: 'Invalid or expired recovery code.' });
    }

    const user = mockUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      return res.status(404).json({ message: 'User account not found.' });
    }

    user.passwordHash = hashPassword(newPassword);
    passwordResetTokens.delete(resetToken);

    res.json({
      success: true,
      message: 'Password updated successfully. You can now log in with your new password.',
    });
  });

  apiRouter.post('/auth/change-password', (req, res) => {
    if (!req.body) return res.status(400).json({ message: 'Request payload missing.' });
    const { email, currentPassword, newPassword } = req.body;

    if (!email || !currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters long.' });
    }

    const user = mockUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    user.passwordHash = hashPassword(newPassword);

    res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  });

  apiRouter.post('/auth/refresh', (req, res) => {
    if (!req.body || !req.body.refreshToken) {
      return res.status(400).json({ message: 'Refresh token required' });
    }

    // Generate new token pair
    const tokens = generateTokens('user-refreshed', 'veterinarian');
    res.json(tokens);
  });

  apiRouter.post('/auth/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully.' });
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
      time: req.body.time || '10:00 AM',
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
