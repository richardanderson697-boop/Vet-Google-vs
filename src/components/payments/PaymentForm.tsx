import React, { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, CreditCard } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface PaymentFormProps {
  invoiceId: string;
  amount: number;
  onSuccess?: () => void;
}

export function PaymentForm({ invoiceId, amount, onSuccess }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setProcessing(true);
    setError(null);

    try {
      // Step 1: Create payment intent on server
      const res = await apiClient.post<any>('/payments/intent', { invoice_id: invoiceId, amount });

      if (stripe && elements) {
        const cardElement = elements.getElement(CardElement);
        if (cardElement && res.client_secret) {
          const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
            res.client_secret,
            { payment_method: { card: cardElement } }
          );
          if (stripeError) {
            setError(stripeError.message || 'Payment failed');
            return;
          }
        }
      }

      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Payment processing failed');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <CreditCard className="h-5 w-5 text-blue-600" />
          Secure Payment
        </CardTitle>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Shield className="h-3.5 w-3.5 text-green-600" /> PCI-Compliant Stripe Integration
        </p>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 border rounded-md bg-white">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': { color: '#aab7c4' },
                  },
                },
              }}
            />
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-100 rounded-md">
            <span className="font-semibold text-sm">Total Due</span>
            <span className="text-xl font-bold text-slate-900">
              ${(amount / 100).toFixed(2)}
            </span>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={processing}
          >
            {processing ? 'Processing Payment...' : `Pay $${(amount / 100).toFixed(2)}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
