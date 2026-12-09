/**
 * @file useTone.hook.jsx
 * @module utilities/custom-hooks/tone
 * @description The color mix of the screen being shown. MainLayout provides it;
 * anything outside falls back to the Notes mix.
 */

import { createContext, useContext } from 'react';
import { tones } from '../../../styles/Themes';

export const ToneContext = createContext(tones.notes);

export const useTone = () => useContext(ToneContext);
