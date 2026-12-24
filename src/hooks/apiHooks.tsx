import { useState, useEffect, useCallback } from "react";
import { Job, Automation, AlertSettings } from "../constants/types";
import { parseAlert } from "../constants/utils";
import axios from "axios";
const baseUrl = import.meta.env.REACT_APP_API_BASE_URL;

// Generic data fetching hook
export const useFetchData = <T,>(url: string) => {
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const response = await axios.get(url);
            setData(response.data.data);
            setError("");
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "A server error occurred. Please try again later."
                );
            } else {
                setError("An unknown error occurred.");
            }
            console.error("Error fetching data:", err);
        } finally {
            setLoading(false);
        }
    }, [url]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return { data, loading, error, refetch: fetchData };
};

// Hook to delete a job
export const useDeleteJob = () => {
    const [loading, setLoading] = useState(false); // Loading state
    const [error, setError] = useState<string | null>(null); // Error state

    const deleteJob = async (jobId: number, onSuccess?: () => void): Promise<boolean> => {
        setLoading(true);
        setError(null); // Reset error state
        try {
            await axios.delete(`${baseUrl}/delete-job`, {
                params: { id: jobId },
            });
            if (onSuccess) {
                onSuccess(); // Execute the success callback
            }
            return true; // Indicate success
        } catch (err) {
            console.error("Failed to delete the job:", err);
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message || "An error occurred while deleting the job."
                );
            } else {
                setError("An unknown error occurred while deleting the job.");
            }
            return false; // Indicate failure
        } finally {
            setLoading(false);
        }
    };

    return { deleteJob, loading, error };
};

// Hook to create or update a job
export const useJobSubmission = () => {
    const [loading, setLoading] = useState(false); // Loading state
    const [error, setError] = useState<string | null>(null); // Error state

    const submitJob = async (
        mode: "create" | "edit",
        job: Job,
        userId: number,
        onSuccess?: (id: number) => void
    ) => {
        setLoading(true);
        setError(null); // Reset error state
        try {
            if (userId < 0) {
                setError("Please Sign In.");
                return false; // Indicate failure
            }

            const body = {
                name: job.name,
                start_date: job.start_date,
                end_date: job.end_date,
                active: true,
                continuous: job.continuous,
                interval: job.interval,
                time_unit: job.time_unit,
                specific_time: job.specific_time,
                automation_id: job.automation_id,
                user_id: userId,
                parameters: job.arguments,
            };

            if (mode === "create") {
                await axios.post(`${baseUrl}/create-job`, body, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                });
                return true; // Indicate success
            } else if (mode === "edit") {
                await axios.put(`${baseUrl}/update-job/`, body, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                    params: { id: job.id },
                });
                if (onSuccess) {
                    onSuccess(job.id);
                }
                return true; // Indicate success
            }
        } catch (err) {
            let errorMessage = "An unknown error occurred. Please try again."; // Default error message

            if (axios.isAxiosError(err)) {
                errorMessage = err.response?.data?.message || "An axios error occurred.";
                console.error("Error response:", errorMessage);

                if (errorMessage.includes("SQLITE_CONSTRAINT: UNIQUE constraint failed")) {
                    errorMessage = `"${job.name}" is Already in Use`;
                }
            } else {
                console.error("An unknown error occurred:", err);
            }

            setError(errorMessage); // Set the error message in state
            return false; // Indicate failure
        }
        finally {
            setLoading(false);
        }
    };

    return { submitJob, loading, error };
};

const fetchAlert = async (jobId: number): Promise<AlertSettings> => {
    const { data } = await axios.get(`${baseUrl}/criteria`, { params: { id: jobId } });
    return parseAlert(data.data?.criteria);
};

export const hasAlert = async (jobId: number) => (await fetchAlert(jobId)).on.length > 0;

// Hook to read and save a job's alert
export const useAlert = (jobId: number) => {
    const [alert, setAlert] = useState<AlertSettings | null>(null); // null until loaded
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const describe = (err: unknown) =>
        (axios.isAxiosError(err) && err.response?.data?.message) || "Could not reach the API. Please try again later.";

    useEffect(() => {
        let current = true;
        fetchAlert(jobId)
            .then((found) => current && setAlert(found))
            .catch((err) => current && setError(describe(err)));
        return () => { current = false; };
    }, [jobId]);

    // Saving an alert with nothing in on turns it off
    const save = async (next: AlertSettings): Promise<boolean> => {
        setSaving(true);
        setError("");
        try {
            await axios.put(`${baseUrl}/criteria`, { criteria: next }, { params: { id: jobId } });
            setAlert(next);
            return true;
        } catch (err) {
            setError(describe(err));
            return false;
        } finally {
            setSaving(false);
        }
    };

    return { alert, saving, error, save };
};

// Specific hooks for automation and job fetching
export const useFetchAutomations = () => {
    return useFetchData<Automation>(`${baseUrl}/read-automation`);
};

export const useFetchJobs = () => {
    return useFetchData<Job>(`${baseUrl}/read-job`);
};
