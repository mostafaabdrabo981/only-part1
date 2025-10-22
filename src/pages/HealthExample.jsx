import React, { useEffect } from 'react';
import checkApiHealth from '../services/checkApiHealth';

export default function HealthExample() {
  useEffect(() => {
    let mounted = true;
    (async () => {
      const ok = await checkApiHealth(4000);
      if (!mounted) return;
      // You can use the boolean to update local state or UI
      if (ok) {
        console.log('Health check passed');
      } else {
        console.warn('Health check failed');
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <div>
      <h3>API Health Example</h3>
      <p>Open console to see health check result.</p>
    </div>
  );
}
