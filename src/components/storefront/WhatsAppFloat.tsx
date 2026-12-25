"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export function WhatsAppFloat() {
  const [number, setNumber] = useState("254717582998");
  const [message, setMessage] = useState(
    "Hello MAYDO, I would like assistance with your products.",
  );
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    fetch("/api/store-settings")
      .then((response) => response.json())
      .then((settings: {
        whatsappNumber?: string;
        whatsappDefaultGreeting?: string;
        whatsappFloatingEnabled?: boolean;
      }) => {
        if (settings.whatsappNumber) setNumber(settings.whatsappNumber);
        if (settings.whatsappDefaultGreeting) setMessage(settings.whatsappDefaultGreeting);
        setVisible(settings.whatsappFloatingEnabled !== false);
      })
      .catch(() => undefined);
  }, []);

  if (!visible) return null;

  return (
    <a
      className="whatsapp-float"
      href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with MAYDO on WhatsApp"
    >
      <Image src="/whatsapp.svg" alt="" width={30} height={30} aria-hidden="true" />
    </a>
  );
}
