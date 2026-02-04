import { createContext } from 'react';
import { ColorSchemeName } from 'react-native';

export const ThemeContext = createContext<ColorSchemeName>('light');
