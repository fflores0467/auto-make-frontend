import React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

type PageProps = {
    title: string;
    description?: React.ReactNode;
    action?: React.ReactNode;
    children: React.ReactNode;
};

// The heading and width every screen shares
export const Page: React.FC<PageProps> = ({ title, description, action, children }) => (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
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
