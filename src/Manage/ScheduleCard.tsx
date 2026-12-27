import React from 'react';
import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Tune from '@mui/icons-material/Tune';
import { isViewing } from '../auth';
import { Job } from '../constants/types';
import { describeArguments, describeEnd, describeFrequency, formatDate, getLocalTodayDate, parseJobArguments } from '../constants/utils';
import { Details } from '../components/Details';
import { ScheduleBox } from '../components/ScheduleBox';
import { scheduleAnchor } from '../hooks/useLinked';

type ScheduleCardProps = {
    job: Job;
    automationName: string;
    onEdit: () => void;
    onDelete: () => void;
};

export const ScheduleCard: React.FC<ScheduleCardProps> = ({ job, automationName, onEdit, onDelete }) => {
    const status = !job.active ? 'Stopped' : job.start_date.slice(0, 10) > getLocalTodayDate() ? `Starts ${formatDate(job.start_date)}` : 'Running';

    return (
        <ScheduleBox id={job.id}>
            <CardContent>
                <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h2" sx={{ overflowWrap: 'anywhere' }}>{job.name}</Typography>
                    <Chip size="small" label={status} color={job.active ? 'success' : 'default'} />
                </Stack>
                <Typography variant="body2" color="text.secondary">{automationName}</Typography>
                <Typography variant="body2" sx={{ mt: 1.5, mb: 2 }}>{describeFrequency(job)}. {describeEnd(job)}.</Typography>
                <Details items={describeArguments(parseJobArguments(job.arguments))} />
            </CardContent>
            <CardActions sx={{ px: 1.5, pb: 1.5 }}>
                <Button size="small" startIcon={<EditOutlined />} disabled={isViewing} onClick={onEdit}>Edit</Button>
                <Button size="small" startIcon={<Tune />} component={Link} to={`/alerts#${scheduleAnchor(job.id)}`}>Alert</Button>
                <Button size="small" color="error" startIcon={<DeleteOutline />} disabled={isViewing} onClick={onDelete} sx={{ ml: 'auto !important' }}>Delete</Button>
            </CardActions>
        </ScheduleBox>
    );
};
