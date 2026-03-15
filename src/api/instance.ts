import type { IRentHubApi } from './IRentHubApi';

let apiInstance: IRentHubApi | null = null;

export function setApi(api: IRentHubApi): void {
  apiInstance = api;
}

export function getApi(): IRentHubApi {
  if (!apiInstance) {
    throw new Error(
      'RentHub API not initialized. Call setApi() in App.tsx (e.g. from ApiProvider).'
    );
  }
  return apiInstance;
}
