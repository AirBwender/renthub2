/**
 * Backend selection for RentHub.
 * Set BACKEND to 'prisma' and API_BASE_URL to your Node/Prisma REST API
 * when you deploy your PostgreSQL backend.
 */
export const BACKEND: 'firebase' | 'prisma' = 'firebase';

/** Base URL of your Prisma/PostgreSQL REST API (e.g. https://api.yourapp.com/v1) */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';
