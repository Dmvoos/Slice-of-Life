import React from 'react';
import { StudioEnv } from '../StudioEnv';

/**
 * Backward-compatible wrapper for WartegStudioEnv using the reusable StudioEnv pipeline.
 */
export const WartegStudioEnv: React.FC = () => <StudioEnv scene="stage_warteg" />;
