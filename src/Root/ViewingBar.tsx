import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { stopViewing } from '../auth';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import GlobalStyles from '@mui/material/GlobalStyles';
import Typography from '@mui/material/Typography';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';

const HEIGHT = 48;

// Stays at the top while the admin sees the site as someone else, so they always know, and can always leave
export const ViewingBar = () => {
  const { username } = useSelector((state: RootState) => state.user);

  return (
    <>
      <GlobalStyles styles={{ html: { scrollPaddingTop: HEIGHT } }} /> {/* Links to a schedule or message stop below it */}
      <Alert
        role="region" aria-label="Viewing as someone else" severity="warning" square icon={<VisibilityOutlined fontSize="inherit" />}
        action={<Button color="inherit" size="small" sx={{ minWidth: 0 }} onClick={() => stopViewing()}>Exit</Button>}
        sx={{ height: HEIGHT, py: 0, alignItems: 'center', '& .MuiAlert-message': { display: 'flex', minWidth: 0, flexGrow: 1 }, '& .MuiAlert-action': { pt: 0, pl: 1 } }}
      >
        <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>{username ? `Viewing as ${username}` : 'Viewing as someone else'}</Typography>
        <Typography variant="body2" noWrap sx={{ flexShrink: 0, whiteSpace: 'pre' }}>, read-only</Typography>
      </Alert>
    </>
  );
};
