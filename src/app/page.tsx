'use client';

import { WorshipFlowProvider } from '@/context/worship-flow-context';
import { WorshipFlow } from '@/components/app/worship-flow';

export default function Home() {
  return (
    <WorshipFlowProvider>
      <WorshipFlow />
    </WorshipFlowProvider>
  );
}
