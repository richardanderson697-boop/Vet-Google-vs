import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface MFAVerificationFormProps {
  email: string;
  mfaSessionToken?: string;
  onBack?: () => void;
}

export function MFAVerificationForm({ email, mfaSessionToken, onBack }: MFAVerificationFormProps) {
  const navigate = useNavigate();
  const verifyMFA = useAuthStore((state) => state.verifyMFA);
  const [token, setToken] = useState('123456');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await verifyMFA(email, token, mfaSessionToken);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid verification code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-lg border-slate-200">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Two-Factor Authentication
          </CardTitle>
          <p className="text-center text-sm text-muted-foreground">
            Security verification code sent to <span className="font-semibold text-slate-800">{email}</span>
          </p>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-center text-slate-700">
                Enter 6-digit verification code
              </label>
              <Input
                type="text"
                maxLength={6}
                placeholder="123456"
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
                className="text-center text-2xl tracking-widest font-mono h-12"
                autoFocus
              />
              <p className="text-[11px] text-center text-slate-500 mt-2 bg-slate-100 p-2 rounded">
                💡 Demo MFA Code: <code className="font-bold text-blue-600 font-mono">123456</code>
              </p>
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 font-medium" disabled={isSubmitting || token.length !== 6}>
              {isSubmitting ? 'Verifying...' : 'Verify & Continue'}
            </Button>

            {onBack && (
              <Button type="button" variant="outline" onClick={onBack} className="w-full text-slate-600">
                Back to Sign In
              </Button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

