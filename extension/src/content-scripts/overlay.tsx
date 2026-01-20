// TODO: Implement preview overlay
// Step 12 in the roadmap

import React from 'react';

export const PreviewOverlay = ({ original, enhanced }: any) => {
  return (
    <div>
      <h3>Original:</h3>
      <p>{original}</p>
      <h3>Enhanced:</h3>
      <p>{enhanced}</p>
    </div>
  );
};
