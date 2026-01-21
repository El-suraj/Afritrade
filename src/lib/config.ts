import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { baseSepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'AfriTrade',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_ID as string || '', // Get at cloud.walletconnect.com
  chains: [baseSepolia],
  ssr: true,
});