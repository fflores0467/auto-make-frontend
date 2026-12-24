import React from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

type ConfirmDialogProps = {
    open: boolean;
    title: string;
    text: string;
    confirmLabel: string;
    busy?: boolean;
    error?: string | null;
    onConfirm: () => void;
    onClose: () => void;
};

// Asks before something that can't be undone
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ open, title, text, confirmLabel, busy, error, onConfirm, onClose }) => (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs" aria-labelledby="confirm-title">
        <DialogTitle id="confirm-title">{title}</DialogTitle>
        <DialogContent>
            <DialogContentText>{text}</DialogContentText>
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        </DialogContent>
        <DialogActions>
            <Button onClick={onClose} disabled={busy} autoFocus>Cancel</Button>
            <Button onClick={onConfirm} loading={busy} color="error" variant="contained">{confirmLabel}</Button>
        </DialogActions>
    </Dialog>
);
