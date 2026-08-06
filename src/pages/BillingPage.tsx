import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api-client';
import { CreditCard, DollarSign, FileCheck } from 'lucide-react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { PaymentForm } from '@/components/payments/PaymentForm';

const stripePromise = loadStripe('pk_test_sample');

export function BillingPage() {
  const [selectedInvoice, setSelectedInvoice] = React.useState<any>(null);

  const { data: invoices } = useQuery<any>({
    queryKey: ['invoices'],
    queryFn: () => apiClient.get('/billing/invoices'),
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Billing & Invoices</h1>
        <p className="text-muted-foreground">Manage client invoices and process payments</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Client Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {invoices?.map((inv: any) => (
                  <div key={inv.id} className="p-4 border rounded-lg flex items-center justify-between">
                    <div>
                      <div className="font-bold text-base flex items-center gap-2">
                        {inv.invoiceNumber}
                        <Badge variant={inv.status === 'paid' ? 'default' : 'outline'}>
                          {inv.status}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Client: {inv.ownerName} &bull; Pet: {inv.petName}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 mt-2">
                        Total: ${(inv.total / 100).toFixed(2)}
                      </div>
                    </div>
                    <div>
                      {inv.status !== 'paid' && (
                        <Button onClick={() => setSelectedInvoice(inv)}>
                          Pay Invoice
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          {selectedInvoice ? (
            <Elements stripe={stripePromise}>
              <PaymentForm 
                invoiceId={selectedInvoice.id} 
                amount={selectedInvoice.total} 
                onSuccess={() => setSelectedInvoice(null)}
              />
            </Elements>
          ) : (
            <Card className="p-6 text-center text-muted-foreground border-dashed">
              <CreditCard className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Select an invoice to process secure credit card payment</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
