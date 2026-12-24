import { createTheme } from '@mui/material/styles';

// Follows each person's light or dark setting
export const theme = createTheme({
    cssVariables: true,
    colorSchemes: {
        light: { palette: { primary: { main: '#2e7d32' }, background: { default: '#f5f7f5' } } },
        dark: { palette: { primary: { main: '#81c784' } } },
    },
    shape: { borderRadius: 10 },
    typography: {
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        h1: { fontSize: '1.75rem', fontWeight: 700 },
        h2: { fontSize: '1.15rem', fontWeight: 600 },
        button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
        MuiButton: { defaultProps: { disableElevation: true } },
        MuiCard: { defaultProps: { variant: 'outlined' } },
        // Dark mode lightens pop-ups so they stand out. One that fills a phone's screen should match the other pages
        MuiDialog: { styleOverrides: { paperFullScreen: { backgroundImage: 'none' } } },
        MuiTextField: { defaultProps: { fullWidth: true } },
    },
});
