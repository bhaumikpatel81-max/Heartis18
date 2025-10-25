"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GIFTS } from "@/lib/gifts"

interface PaymentModalProps {
  isOpen: boolean
  giftId: string
  recipientName: string
  onClose: () => void
  onPaymentComplete: (giftId: string) => void
}

export default function PaymentModal({ isOpen, giftId, recipientName, onClose, onPaymentComplete }: PaymentModalProps) {
  const [cardNumber, setCardNumber] = useState("")
  const [expiryDate, setExpiryDate] = useState("")
  const [cvv, setCvv] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  if (!isOpen) return null

  const gift = GIFTS.find((g) => g.id === giftId)
  if (!gift) return null

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // Validate card details
      if (!cardNumber || !expiryDate || !cvv) {
        setError("Please fill in all card details")
        setLoading(false)
        return
      }

      // In production, this would call Stripe API
      // For now, simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 1500))

      onPaymentComplete(giftId)
      onClose()
    } catch (err) {
      setError("Payment failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background w-full max-w-md rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-foreground mb-6">Complete Payment</h2>

        {/* Order Summary */}
        <div className="p-4 bg-muted rounded-lg mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm text-muted-foreground">Sending to</p>
              <p className="font-semibold text-foreground">{recipientName}</p>
            </div>
            <div className="text-3xl">{gift.emoji}</div>
          </div>
          <div className="border-t border-border pt-3 flex items-center justify-between">
            <span className="text-foreground font-medium">{gift.name}</span>
            <span className="text-lg font-bold text-primary">${gift.price.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Form */}
        <form onSubmit={handlePayment} className="space-y-4 mb-6">
          {/* Card Number */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Card Number</label>
            <Input
              type="text"
              placeholder="4242 4242 4242 4242"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value.replace(/\s/g, ""))}
              maxLength={16}
              disabled={loading}
            />
          </div>

          {/* Expiry and CVV */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Expiry Date</label>
              <Input
                type="text"
                placeholder="MM/YY"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                maxLength={5}
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">CVV</label>
              <Input
                type="text"
                placeholder="123"
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                maxLength={3}
                disabled={loading}
              />
            </div>
          </div>

          {/* Error Message */}
          {error && <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">{error}</div>}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            disabled={loading}
          >
            {loading ? "Processing..." : `Pay $${gift.price.toFixed(2)}`}
          </Button>
        </form>

        {/* Close Button */}
        <Button variant="outline" onClick={onClose} className="w-full bg-transparent" disabled={loading}>
          Cancel
        </Button>

        {/* Security Note */}
        <p className="text-xs text-muted-foreground text-center mt-4">
          Your payment information is secure and encrypted
        </p>
      </div>
    </div>
  )
}
