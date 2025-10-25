"use client"

import { useState } from "react"
import GiftPicker from "@/components/gifts/gift-picker"
import PaymentModal from "@/components/gifts/payment-modal"

interface GiftButtonProps {
  recipientId: string
  recipientName: string
  onGiftSent: (giftId: string) => void
}

export default function GiftButton({ recipientId, recipientName, onGiftSent }: GiftButtonProps) {
  const [giftPickerOpen, setGiftPickerOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(null)

  const handleSelectGift = (giftId: string) => {
    setSelectedGiftId(giftId)
    setGiftPickerOpen(false)
    setPaymentOpen(true)
  }

  const handlePaymentComplete = async (giftId: string) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("heartis_user") || "{}")

      const response = await fetch("/api/gifts/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: currentUser.id,
          recipientId,
          giftId,
        }),
      })

      if (response.ok) {
        onGiftSent(giftId)
        setPaymentOpen(false)
        setSelectedGiftId(null)
      }
    } catch (error) {
      console.error("[v0] Error sending gift:", error)
    }
  }

  return (
    <>
      <button
        onClick={() => setGiftPickerOpen(true)}
        className="w-10 h-10 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center transition-smooth flex-shrink-0 text-lg"
      >
        🎁
      </button>

      <GiftPicker
        isOpen={giftPickerOpen}
        onClose={() => setGiftPickerOpen(false)}
        onSelectGift={handleSelectGift}
        onProceedToPayment={handleSelectGift}
      />

      {selectedGiftId && (
        <PaymentModal
          isOpen={paymentOpen}
          giftId={selectedGiftId}
          recipientName={recipientName}
          onClose={() => {
            setPaymentOpen(false)
            setSelectedGiftId(null)
          }}
          onPaymentComplete={handlePaymentComplete}
        />
      )}
    </>
  )
}
