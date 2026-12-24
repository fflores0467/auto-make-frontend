import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// Labels with their values, in as many columns as fit
export const Details = ({ items }: { items: [label: string, value: string][] }) => (
    <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 2, m: 0 }}>
        {items.map(([label, value]) => (
            <div key={label}>
                <Typography component="dt" variant="caption" color="text.secondary">{label}</Typography>
                <Typography component="dd" variant="body2" sx={{ m: 0, overflowWrap: 'anywhere' }}>{value}</Typography>
            </div>
        ))}
    </Box>
);
