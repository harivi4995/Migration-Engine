'use client';

export function mockLogin(email: string) {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('mock_user_email', email);
    window.dispatchEvent(new Event('mock-auth-changed'));
  }
}

export function mockLogout() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem('mock_user_email');
    window.dispatchEvent(new Event('mock-auth-changed'));
  }
}
