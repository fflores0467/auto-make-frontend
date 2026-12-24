import { useRef, useState } from 'react';
import { TurnOnDialog } from '../components/TurnOnDialog';
import { reachesNobody } from '../push';

// Offers to turn on notifications if none of the person's devices would get an alert. Show the prompt on the page,
// and call ask with what was just done, e.g. "Your alert is saved"
export const useTurnOnPrompt = (onDone: (message: string) => void) => {
    const [done, setDone] = useState('');
    const [open, setOpen] = useState(false);
    const asked = useRef(false); // Once per visit to a page is enough

    const ask = async (what: string) => {
        if (asked.current || !await reachesNobody().catch(() => false)) return; // It's saved, so this isn't worth an error
        asked.current = true;
        setDone(what);
        setOpen(true);
    };

    const handleDone = () => {
        setOpen(false);
        onDone('Notifications are on for this device.');
    };

    return { ask, prompt: <TurnOnDialog open={open} done={done} onDone={handleDone} onClose={() => setOpen(false)} /> };
};
