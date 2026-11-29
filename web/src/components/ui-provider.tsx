'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { en, type Ui } from '@/lib/i18n/ui/en';

const UiContext = createContext<Ui>(en);

export function UiProvider({ ui, children }: { ui: Ui; children: ReactNode }) {
  return <UiContext value={ui}>{children}</UiContext>;
}

export function useUi(): Ui {
  return useContext(UiContext);
}
