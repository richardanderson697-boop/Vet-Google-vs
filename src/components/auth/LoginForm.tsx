import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Eye, EyeOff, ShieldCheck, UserPlus, LogIn, KeyRound, CheckCircle2 } from 'lucide-react';
import { MFAVerificationForm } from './MFAVerificationForm';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['veterinarian', 'pet_owner', 'clinic_admin']),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export function LoginForm() {
  const navigate = useNavigate();
  const { login, register, forgotPassword, resetPassword } = useAuthStore();
  
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'forgot'>('login');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showMFA, setShowMFA] = useState(false);
  const [mfaData, setMfaData] = useState<{ email: string; mfaSessionToken?: string }>({ email: '' });

  // Forgot password flow state
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isForgotLoading, setIsForgotLoading] = useState(false);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'dr.smith@vetclinic.com',
      password: 'VetClinic2026!',
    },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      role: 'veterinarian',
    },
  });

  async function onLoginSubmit(data: LoginFormValues) {
    try {
      setError(null);
      setSuccessMessage(null);
      
      const result = await login(data.email, data.password);
      
      if (result.requiresMFA) {
        setMfaData({ email: result.email || data.email, mfaSessionToken: result.mfaSessionToken });
        setShowMFA(true);
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your email and password.');
    }
  }

  async function onRegisterSubmit(data: RegisterFormValues) {
    try {
      setError(null);
      setSuccessMessage(null);
      await register(data);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  }

  async function handleSendResetCode(e: React.FormEvent) {
    e.preventDefault();
    if (!forgotEmail) return setError('Please enter your email address');

    try {
      setError(null);
      setIsForgotLoading(true);
      const res = await forgotPassword(forgotEmail);
      setSuccessMessage(res.message);
      if (res.resetToken) {
        setResetCode(res.resetToken);
      }
      setForgotStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to request password reset code.');
    } finally {
      setIsForgotLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetCode || !newPassword) return setError('Recovery code and new password are required');
    if (newPassword.length < 8) return setError('Password must be at least 8 characters');

    try {
      setError(null);
      setIsForgotLoading(true);
      const res = await resetPassword({ email: forgotEmail, resetToken: resetCode, newPassword });
      setSuccessMessage(res.message);
      loginForm.setValue('email', forgotEmail);
      loginForm.setValue('password', newPassword);
      setTimeout(() => {
        setActiveTab('login');
        setForgotStep(1);
        setSuccessMessage('Password reset complete! Log in with your new credentials.');
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Password reset failed.');
    } finally {
      setIsForgotLoading(false);
    }
  }

  if (showMFA) {
    return (
      <MFAVerificationForm 
        email={mfaData.email} 
        mfaSessionToken={mfaData.mfaSessionToken}
        onBack={() => setShowMFA(false)}
      />
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card className="w-full max-w-md shadow-xl border-slate-200 bg-white">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white font-bold text-2xl shadow-md">
            🐾
          </div>
          <CardTitle className="text-2xl font-extrabold text-slate-900">VetClinic Platform</CardTitle>
          <p className="text-xs text-slate-500 font-medium">Veterinary Medical Records & Practice Portal</p>

          {/* Navigation Tabs */}
          <div className="flex rounded-lg bg-slate-100 p-1 mt-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setActiveTab('login'); setError(null); setSuccessMessage(null); }}
              className={`flex-1 py-1.5 rounded-md transition-all flex items-center justify-center gap-1 ${
                activeTab === 'login' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('register'); setError(null); setSuccessMessage(null); }}
              className={`flex-1 py-1.5 rounded-md transition-all flex items-center justify-center gap-1 ${
                activeTab === 'register' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Register
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('forgot'); setError(null); setSuccessMessage(null); }}
              className={`flex-1 py-1.5 rounded-md transition-all flex items-center justify-center gap-1 ${
                activeTab === 'forgot' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              Reset PW
            </button>
          </div>
        </CardHeader>

        <CardContent className="pt-2">
          {error && (
            <Alert variant="destructive" className="mb-4 text-xs">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {successMessage && (
            <Alert className="mb-4 text-xs border-green-200 bg-green-50 text-green-800">
              <CheckCircle2 className="h-4 w-4 text-green-600 mr-2" />
              <AlertDescription>{successMessage}</AlertDescription>
            </Alert>
          )}

          {/* 1. SIGN IN FORM */}
          {activeTab === 'login' && (
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                <FormField
                  control={loginForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-slate-700">Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="dr.smith@vetclinic.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={loginForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between items-center">
                        <FormLabel className="text-xs font-semibold text-slate-700">Password</FormLabel>
                        <button
                          type="button"
                          onClick={() => setActiveTab('forgot')}
                          className="text-[11px] text-blue-600 hover:underline font-medium"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            type={showPassword ? 'text' : 'password'} 
                            placeholder="••••••••" 
                            {...field} 
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 shadow-sm"
                  disabled={loginForm.formState.isSubmitting}
                >
                  {loginForm.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </form>

              {/* Demo Role Selector Buttons */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold text-slate-600">Quick Demo Sign-In (Select Role):</p>
                  <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono">PW: VetClinic2026!</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 mt-2">
                  <button 
                    type="button" 
                    onClick={() => {
                      loginForm.setValue('email', 'dr.smith@vetclinic.com');
                      loginForm.setValue('password', 'VetClinic2026!');
                      loginForm.handleSubmit(onLoginSubmit)();
                    }}
                    className="p-2 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded text-left transition-all group"
                  >
                    <div className="text-[11px] font-bold text-slate-800 group-hover:text-blue-700">Dr. Smith</div>
                    <div className="text-[9px] text-slate-500">Veterinarian</div>
                  </button>

                  <button 
                    type="button" 
                    onClick={() => {
                      loginForm.setValue('email', 'owner@example.com');
                      loginForm.setValue('password', 'VetClinic2026!');
                      loginForm.handleSubmit(onLoginSubmit)();
                    }}
                    className="p-2 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded text-left transition-all group"
                  >
                    <div className="text-[11px] font-bold text-slate-800 group-hover:text-blue-700">Jane Doe</div>
                    <div className="text-[9px] text-slate-500">Pet Owner</div>
                  </button>

                  <button 
                    type="button" 
                    onClick={() => {
                      loginForm.setValue('email', 'admin@vetclinic.com');
                      loginForm.setValue('password', 'VetClinic2026!');
                      loginForm.handleSubmit(onLoginSubmit)();
                    }}
                    className="p-2 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded text-left transition-all group"
                  >
                    <div className="text-[11px] font-bold text-slate-800 group-hover:text-blue-700">Alex Admin</div>
                    <div className="text-[9px] text-slate-500">Clinic Admin</div>
                  </button>
                </div>
              </div>
            </Form>
          )}

          {/* 2. REGISTER NEW USER FORM */}
          {activeTab === 'register' && (
            <Form {...registerForm}>
              <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    control={registerForm.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold text-slate-700">First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Sarah" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={registerForm.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold text-slate-700">Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Miller" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={registerForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-slate-700">Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="smiller@vetclinic.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={registerForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-slate-700">Password (min 8 chars)</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            type={showPassword ? 'text' : 'password'} 
                            placeholder="••••••••" 
                            {...field} 
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={registerForm.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-slate-700">User Role</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="w-full flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        >
                          <option value="veterinarian">Veterinarian / Doctor</option>
                          <option value="pet_owner">Pet Owner / Client</option>
                          <option value="clinic_admin">Clinic Administrator / Staff</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 shadow-sm mt-2"
                  disabled={registerForm.formState.isSubmitting}
                >
                  {registerForm.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </Button>
              </form>
            </Form>
          )}

          {/* 3. FORGOT / RESET PASSWORD FORM */}
          {activeTab === 'forgot' && (
            <div className="space-y-4">
              {forgotStep === 1 ? (
                <form onSubmit={handleSendResetCode} className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Enter your registered email address to receive a secure password recovery code.
                  </p>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Email Address</label>
                    <Input
                      type="email"
                      placeholder="dr.smith@vetclinic.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold" disabled={isForgotLoading}>
                    {isForgotLoading ? 'Generating Code...' : 'Request Recovery Code'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Enter the 6-digit recovery code and choose a new password.
                  </p>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">6-Digit Recovery Code</label>
                    <Input
                      type="text"
                      placeholder="123456"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      className="font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">New Password (min 8 chars)</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold" disabled={isForgotLoading}>
                    {isForgotLoading ? 'Updating Password...' : 'Set New Password & Login'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="w-full text-center text-xs text-slate-500 hover:text-slate-800"
                  >
                    ← Back to Request Code
                  </button>
                </form>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

