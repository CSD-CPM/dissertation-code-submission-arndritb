import { ActionCodeSettings } from "firebase/auth";

function resolveOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  if (typeof location !== 'undefined' && (location as Location).origin) {
    return (location as Location).origin;
  }
  return 'http://localhost:4200';
}

const baseUrl = `${resolveOrigin()}/auth/action`;

export const actionCodeSettings: ActionCodeSettings = {
  url: baseUrl,
  handleCodeInApp: true,
};
