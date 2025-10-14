'use client';

import React, { useEffect, useState } from 'react';

type HydrationGuardProps = {
  children: React.ReactNode;
};

export default function HydrationGuard({ children }: HydrationGuardProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Remover atributos inyectados por extensiones que rompen la hidratación
    try {
      const elements = document.querySelectorAll('[bis_skin_checked]');
      elements.forEach((el) => el.removeAttribute('bis_skin_checked'));
    } catch {
      // silencioso
    }
  }, []);

  if (!mounted) return null;
  return <>{children}</>;
}




