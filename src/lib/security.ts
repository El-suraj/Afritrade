import { useState, useEffect } from 'react'
export const validateWalletAddress = (address: string): boolean => {
    return /^0x[a-fA-F0-9]{40}$/.test(address)
  }
  
  export const sanitizeInput = (input: string): string => {
    return input.replace(/[<>]/g, '')
  }
  
  export const validateAmount = (amount: string): boolean => {
    const num = parseFloat(amount)
    return !isNaN(num) && num > 0 && num < 1000000
  }
  
  // Rate limiting for API calls
  export class RateLimiter {
    private requests: number[] = []
    private limit: number
    private window: number
  
    constructor(limit: number, windowMs: number) {
      this.limit = limit
      this.window = windowMs
    }
  
    canMakeRequest(): boolean {
      const now = Date.now()
      this.requests = this.requests.filter(time => now - time < this.window)
      
      if (this.requests.length < this.limit) {
        this.requests.push(now)
        return true
      }
      return false
    }
  }