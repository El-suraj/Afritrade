import { gtag } from '@/lib/gtag';
import { Analytics } from '@vercel/analytics/react';


export const trackEvent = (eventName: string, properties?: any) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, properties)
    }
  }
  
  export const trackInvoiceCreated = (amount: number) => {
    trackEvent('invoice_created', { amount })
  }
  
  export const trackMilestoneReleased = (invoiceId: number, amount: number) => {
    trackEvent('milestone_released', { invoiceId, amount })
  }