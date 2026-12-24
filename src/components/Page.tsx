import React from 'react';
import { Link } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBack from '@mui/icons-material/ArrowBack';

type PageProps = {
    title: string;
    description?: React.ReactNode;
    action?: React.ReactNode;
    back?: { to: string; label: string }; // The page this one is inside. Only on phones, as computers have every page in the top bar
    children: React.ReactNode;
};

// The heading and width every screen shares
export const Page: React.FC<PageProps> = ({ title, description, action, back, children }) => (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
        {back && (
            <Button component={Link} to={back.to} startIcon={<ArrowBack />} sx={{ display: { md: 'none' }, minHeight: 44, ml: -1, mt: -1.5, mb: 1 }}>
                Back to {back.label}
            </Button>
        )}
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
            <Box>
                <Typography variant="h1">{title}</Typography>
                {description && <Typography color="text.secondary" sx={{ mt: 1 }}>{description}</Typography>}
            </Box>
            {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
        </Stack>
        {children}
    </Container>
);
