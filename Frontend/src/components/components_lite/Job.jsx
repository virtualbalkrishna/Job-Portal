import { useMemo, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Bookmark } from 'lucide-react';
import { Badge } from '../ui/badge';
import { useNavigate } from 'react-router-dom';
import { formatSalary } from '@/utils/salary';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { toast } from 'sonner';
import { USER_API_ENDPOINT } from '@/utils/data';
import { setUser } from '@/redux/authSlice';

const Job = ({ job }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const jobId = job?._id;

    const [saving, setSaving] = useState(false);
    const isSaved = useMemo(() => {
        const ids = user?.savedJobs || [];
        return ids.some((id) => String(id) === String(jobId));
    }, [user?.savedJobs, jobId]);

    // Calculate days ago (optional helper)
    const daysAgoFunction = (mongodbTime) => {
        const createdAt = new Date(mongodbTime);
        const currentTime = new Date();
        const timeDifference = currentTime - createdAt;
        return Math.floor(timeDifference / (1000 * 24 * 60 * 60));
    };

    const daysAgo = job?.createdAt ? daysAgoFunction(job.createdAt) : 2;

    const toggleSave = async (e) => {
        e?.stopPropagation?.();
        if (!user) {
            toast.error("Please login to save jobs");
            return;
        }
        if (user?.role?.toLowerCase() !== "student") {
            toast.error("Only students can save jobs");
            return;
        }
        if (!jobId) return;

        setSaving(true);
        try {
            const res = await axios.post(
                `${USER_API_ENDPOINT}/saved-jobs/${jobId}`,
                {},
                { withCredentials: true }
            );
            if (res.data?.success) {
                dispatch(setUser({ ...user, savedJobs: res.data.savedJobs || [] }));
                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to save job");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-5 rounded-md shadow-xl bg-white border border-gray-100 
        cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{daysAgo === 0 ? "Today" : `${daysAgo} days ago`}</p>
                <Button
                    variant="outline"
                    className={`rounded-full transition-colors ${isSaved ? 'bg-blue-50 border-blue-200 text-[#022bf8]' : 'text-gray-500'}`}
                    size="icon"
                    disabled={saving}
                    onClick={toggleSave}
                >
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#022bf8] text-[#022bf8]' : ''}`} />
                </Button>
            </div>

            <div className="flex items-center gap-4 my-4">
                <Button variant="outline" className="p-1 w-12 h-12 rounded-full" size="icon">
                    <Avatar className="w-10 h-10">
                        <AvatarImage src={job?.company?.logo || "https://github.com/shadcn.png"} />
                        <AvatarFallback>CN</AvatarFallback>
                    </Avatar>
                </Button>
                <div>
                    <h1 className="font-bold text-lg">{job?.company?.name || "Company Name"}</h1>
                    <p className="text-sm text-gray-600">{job?.location || "Nepal"}</p>
                </div>
            </div>

            <div className="mt-4">
                <h1 className="font-bold text-lg my-2">{job?.title || "Job Title"}</h1>
                <p className="text-sm text-gray-600 line-clamp-3">
                    {job?.description || "No description available."}
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-4">
                <Badge className="text-blue-700 font-bold" variant="ghost">
                    {job?.position || "10"} Positions
                </Badge>
                <Badge className="text-[#F83002] font-bold" variant="ghost">
                    {job?.jobType || "Full Time"}
                </Badge>
                <Badge className="text-[#7209b7] font-bold" variant="ghost">
                    {formatSalary(job?.salary || "24")}
                </Badge>
            </div>

            <div className="flex items-center gap-4 mt-6">
                <Button onClick={() => {
                    navigate(`/description/${jobId}`);
                }} variant="outline" className="font-semibold px-6">Details</Button>
                <Button
                    className={`font-semibold px-6 transition-all duration-300 ${isSaved ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-[#022bf8] hover:bg-[#0122cc] text-white'}`}
                    disabled={saving}
                    onClick={toggleSave}
                >
                    {isSaved ? 'Saved' : 'Save For Later'}
                </Button>
            </div>
        </div>
    );
};

export default Job;