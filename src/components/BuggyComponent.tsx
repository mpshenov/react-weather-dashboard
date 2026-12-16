import { useState } from 'react';

export function BuggyComponent() {
  const [shouldThrow, setShouldThrow] = useState(false);
  if (shouldThrow) throw new Error('Test error');
  return <button onClick={() => setShouldThrow(true)}>Throw error</button>;
}
