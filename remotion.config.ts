import { Config } from '@remotion/cli/config';

// GPU-First Rendering (RTX 3060 Permanent Standard): ANGLE WebGL + Hardware Acceleration Required + Concurrency 4
Config.setChromiumOpenGlRenderer('angle');
Config.setHardwareAcceleration('required');
Config.setColorSpace('bt709');
Config.setConcurrency(4);
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
Config.setPublicDir('./public');
