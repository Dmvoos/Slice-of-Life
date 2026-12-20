import React from 'react';
import { StudioPostProcessing } from '../StudioPostProcessing';

interface WartegPostProcessingProps {
  focusTarget?: [number, number, number];
  vignetteDarkness?: number;
}

/**
 * Backward-compatible wrapper for WartegPostProcessing using StudioPostProcessing.
 */
export const WartegPostProcessing: React.FC<WartegPostProcessingProps> = ({
  vignetteDarkness,
}) => <StudioPostProcessing scene="stage_warteg" vignetteDarkness={vignetteDarkness} />;
