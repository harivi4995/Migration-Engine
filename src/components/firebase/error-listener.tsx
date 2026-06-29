
'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';

/**
 * A central listener component that catches Firestore permission errors
 * and re-throws them to be caught by the development environment's 
 * error boundaries or overlay.
 */
export function FirebaseErrorListener() {
  useEffect(() => {
    const handleError = (error: any) => {
      // In development, this will trigger the Next.js error overlay
      // with the rich contextual information provided by FirestorePermissionError
      throw error;
    };

    errorEmitter.on('permission-error', handleError);
    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  return null;
}
