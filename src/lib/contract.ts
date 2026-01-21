import { createConfig, http } from 'wagmi'
import { baseSepolia } from 'wagmi/chains'
import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { parseAbi } from 'viem'

export const ESCROW_ADDRESS = process.env.NEXT_PUBLIC_ESCROW_ADDRESS as `0x${string}`
export const USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`

export const ESCROW_ABI = parseAbi([
  // 1. Define the struct first
  "struct Milestone { uint256 amount; bool released; string description; }",

  // 2. Use the struct name "Milestone" in your function signatures
  "function createInvoice(address _buyer, address _token, uint256 _totalAmount, uint256 _deadline, uint256[] memory _milestoneAmounts, string[] memory _milestoneDescriptions) external returns (uint256)",
  "function fundInvoice(uint256 _invoiceId) external",
  "function releaseMilestone(uint256 _invoiceId, uint256 _milestoneIndex) external",
  "function refundInvoice(uint256 _invoiceId) external",
  "function getInvoice(uint256 _invoiceId) external view returns (uint256 id, address seller, address buyer, address token, uint256 totalAmount, uint256 deadline, uint8 status, uint256 createdAt, uint256 releasedAmount)",
  
  // 3. Fix this line to use the named struct "Milestone[]"
  "function getMilestones(uint256 _invoiceId) external view returns (Milestone[] memory)",
  
  "function getSellerInvoices(address _seller) external view returns (uint256[])",
  "function getBuyerInvoices(address _buyer) external view returns (uint256[])",
  
  "event InvoiceCreated(uint256 indexed invoiceId, address indexed seller, address indexed buyer, uint256 amount)",
  "event InvoiceFunded(uint256 indexed invoiceId, uint256 amount)",
  "event MilestoneReleased(uint256 indexed invoiceId, uint256 milestoneIndex, uint256 amount)"
])

export const USDC_ABI = parseAbi([
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function balanceOf(address account) external view returns (uint256)",
  "function decimals() external view returns (uint8)",
  "function transfer(address to, uint256 amount) external returns (bool)"
]);

export const config = getDefaultConfig({
  appName: 'AfriTrade Rails',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_ID || 'YOUR_PROJECT_ID',
  chains: [baseSepolia],
  transports: {
    [baseSepolia.id]: http()
  },
})

export const formatUSDC = (amount: bigint) => {
  return (Number(amount) / 1e6).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD'
  })
}

export const parseUSDC = (amount: string) => {
  return BigInt(Math.floor(parseFloat(amount) * 1e6))
}