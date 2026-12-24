import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

// A short success message that goes away by itself. Sits above the phone menu
export const Notice = ({ message, onClose }: { message: string; onClose: () => void }) => (
    <Snackbar
        open={!!message}
        autoHideDuration={5000}
        onClose={(_, reason) => reason !== 'clickaway' && onClose()}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 80, md: 24 } }}
    >
        <Alert severity="success" variant="filled" onClose={onClose}>{message}</Alert>
    </Snackbar>
);
