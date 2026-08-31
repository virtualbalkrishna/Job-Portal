import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar'
import { Avatar, AvatarImage } from '../ui/avatar'
import { Mail, Pen, Contact, Camera, Image as ImageIcon, UserCircle, Eye, Download, ScanFace } from 'lucide-react'
import { Badge } from '../ui/badge'
import { useSelector, useDispatch } from 'react-redux'
import WebcamCaptureModal from './WebcamCaptureModal';
import AppliedJobTable from './AppliedJobTable'
import EditProfileModal from './EditProfileModal';
import axios from 'axios';
import { USER_API_ENDPOINT } from '@/utils/data';
import { setUser } from '@/redux/authSlice';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Dialog, DialogContent } from '../ui/dialog';
import { downloadResume, getResumeProxyUrl } from '@/utils/downloadResume';
import SecuritySettings from './SecuritySettings';

export default function Profile() {

    const [open, setOpen] = React.useState(false);
    const { user } = useSelector((store) => store.auth);
    const dispatch = useDispatch();
    const profilePicRef = React.useRef(null);
    const [viewPic, setViewPic] = React.useState(false);
    const [popoverOpen, setPopoverOpen] = React.useState(false);
    const [securityOpen, setSecurityOpen] = React.useState(false);
    const [securityInitialTab, setSecurityInitialTab] = React.useState("password");

    const faceScanRegistered = !!(user?.profile?.hasFaceScan ?? user?.profile?.faceScan);
    const faceLockEnabled = !!user?.profile?.faceLockEnabled;

    const openSecurity = (tab = "password") => {
        setSecurityInitialTab(tab);
        setSecurityOpen(true);
    };

    useEffect(() => {
        const refreshUser = async () => {
            try {
                const res = await axios.get(`${USER_API_ENDPOINT}/me`, { withCredentials: true });
                if (res.data?.success && res.data.user) {
                    dispatch(setUser(res.data.user));
                }
            } catch {
                // ignore — user may not be logged in
            }
        };
        refreshUser();
    }, [dispatch]);
    
    const handleProfilePicChange = async (e) => {
        const file = e.target.files?.[0];
        if(!file) return;
        const formData = new FormData();
        formData.append("file", file);
        formData.append("fileType", "profilePhoto");
        
        try {
            const toastId = toast.loading("Updating profile picture...");
            const res = await axios.post(`${USER_API_ENDPOINT}/profile/update`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
                withCredentials: true,
            });
            if (res.data.success) {
                dispatch(setUser(res.data.user));
                toast.success("Profile picture updated successfully", { id: toastId });
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || "Failed to update profile picture");
        }
    };

    const skills = user?.profile?.skills && user.profile.skills.length > 0
        ? user.profile.skills
        : [];

    const [jbProfiles, setJbProfiles] = useState({ linkedin: "", github: "", portfolio: "" });

    useEffect(() => {
        const load = async () => {
            try {
                const res = await axios.get(`${USER_API_ENDPOINT}/jobfinder/profiles`, { withCredentials: true });
                if (res.data.success) setJbProfiles(res.data.profiles || { linkedin: "", github: "", portfolio: "" });
            } catch (e) {
                // ignore
            }
        };
        load();
    }, []);

    const isResume = !!user?.profile?.resume;
    const email = user?.email?.trim() || "";
    const gmailComposeUrl = email
        ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`
        : "#";


    return (
        <div>
            <Navbar />
            <div className='max-w-7xl mx-auto bg-white border-2 border-blue-600 
            rounded-2xl my-5 p-8 shadow-lg hover:shadow-blue-200'>
                <div className='flex justify-between items-start gap-4'>
                    <div className='flex items-start gap-5'>
                        <div className="relative">
                            <Avatar onClick={() => setPopoverOpen(true)} className='cursor-pointer h-24 w-24 flex-shrink-0 relative border-4 border-white shadow-sm'>
                                <AvatarImage src={user?.profile?.profilePhoto || "https://scontent.fktm8-1.fna.fbcdn.net/v/t39.30808-1/370933388_856168316018959_7064665180837417354_n.jpg?stp=dst-jpg_s200x200_tt6&_nc_cat=100&ccb=1-7&_nc_sid=1d2534&_nc_ohc=pjjcW6v-jooQ7kNvwHZXDHM&_nc_oc=Ado4NAS4b9xBUVTVLBghMFD0aqh6webO-2aCeJNn1yseDkoSv-tb-AqFLEDatynjr3AcUSf2Gy5GHUHLQ9Oeh_Kj&_nc_zt=24&_nc_ht=scontent.fktm8-1.fna&_nc_gid=wzS4oB-rmNFUs3HkRJtfrg&_nc_ss=7b2a8&oh=00_Af7QtbSzehxQvsdw6Do4dBx56fU0Tth3TqLwFFfq7-Lazg&oe=6A179DFE"} alt="profile" className="object-cover" />
                            </Avatar>
                            
                            <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                                <PopoverTrigger asChild>
                                    <button className="absolute bottom-0 right-0 p-1.5 bg-gray-200 hover:bg-gray-300 rounded-full border border-gray-300 shadow-md transition-colors z-10">
                                        <Camera className="w-4 h-4 text-gray-800" />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-60 p-2 rounded-xl shadow-lg border border-gray-100 bg-white" align="start" sideOffset={8}>
                                    <div className="flex flex-col gap-1">
                                        <button 
                                            onClick={() => { setViewPic(true); setPopoverOpen(false); }} 
                                            className="flex items-center gap-3 w-full p-2 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors text-left"
                                        >
                                            <UserCircle className="w-5 h-5 text-gray-700" />
                                            See profile picture
                                        </button>
                                        <button 
                                            onClick={() => { profilePicRef.current?.click(); setPopoverOpen(false); }} 
                                            className="flex items-center gap-3 w-full p-2 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors text-left"
                                        >
                                            <ImageIcon className="w-5 h-5 text-gray-700" />
                                            Choose profile picture
                                        </button>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>
                        <input type="file" accept="image/*" ref={profilePicRef} onChange={handleProfilePicChange} className="hidden" />
                        <div>
                            <h1 className='font-medium text-2xl text-gray-900'>{user?.fullname}</h1>
                            <p className='text-sm text-gray-500 font-medium capitalize mt-0.5'>{user?.role}</p>
                            <p className='text-sm text-gray-600 mt-3 leading-relaxed max-w-2xl'>
                                {user?.profile?.bio || "No bio added yet."}
                            </p>
                        </div>
                    </div>
                    <button onClick={() => { setOpen(true) }} className='p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors' variant="outline">
                        <Pen className='h-5 w-5' />
                    </button>
                </div>

                <div className='my-6 border-t border-gray-100 pt-6 space-y-3.5'>
                    <div className='flex items-center gap-3 text-gray-600'>
                        <Mail className='h-5 w-5 text-gray-400' />
                        <span className='text-sm'>
                            {email ? (
                                <a
                                    href={gmailComposeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:underline hover:text-blue-600 transition-colors"
                                >
                                    {email}
                                </a>
                            ) : (
                                <span className="text-gray-500">No email added</span>
                            )}
                        </span>
                    </div>
                    <div className='flex items-center gap-3 text-gray-600'>
                        <Contact className='h-5 w-5 text-gray-400' />
                        <span className='text-sm'>
                            <a href={`tel:${user?.phoneNumber}`} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-blue-600 transition-colors">
                                {user?.phoneNumber}
                            </a>
                        </span>
                    </div>
                </div>

                <div className='my-6 border-t border-gray-100 pt-6'>
                    <h2 className='font-bold text-gray-900 mb-3 text-lg'>Skills</h2>
                    <div className='flex flex-wrap items-center gap-2'>
                        {
                            skills.length > 0 ? skills.map((skill, index) => (
                                <Badge key={index} className='bg-blue-50 text-blue-700 hover:bg-blue-100 border-none px-3.5 py-1 text-xs font-semibold rounded-full'>
                                    {skill}
                                </Badge>
                            )) : <span className='text-sm text-gray-500'>
                                No skills added yet.
                            </span>
                        }
                    </div>
                </div>
                <div className="my-6 border-t border-gray-100 pt-6">
                    <h2 className="font-bold text-gray-900 mb-3 text-lg">Resume</h2>
                    <div>
                        {isResume ? (
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-gray-700">
                                    {user?.profile?.resumeOriginalName || "Resume"}
                                </span>
                                <a
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    href={getResumeProxyUrl(user?.profile?.resume, user?.profile?.resumeOriginalName || `${user?.fullname}_Resume.pdf`, "inline")}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                    View
                                </a>
                                <button
                                    onClick={() => downloadResume(user?.profile?.resume, user?.profile?.resumeOriginalName || `${user?.fullname}_Resume.pdf`)}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    Download
                                </button>
                            </div>
                        ) : (
                            <span className="text-gray-500 text-sm">No Resume Found</span>
                        )}
                    </div>
                </div>

                

                {/* ── Security & Sign-in card ── */}
                <div className="my-6 border-t border-gray-100 pt-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                                🔒 Security &amp; Sign-in
                            </h2>
                            <p className="text-xs text-gray-500 mt-1">
                                Change your password or set up Face Lock biometric login.
                            </p>
                        </div>
                        <button
                            onClick={() => openSecurity("password")}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition active:scale-95"
                        >
                            Manage Security
                        </button>
                    </div>

                    {/* quick-status badges */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        {faceScanRegistered ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-semibold border border-green-100">
                                <ScanFace className="h-3.5 w-3.5" />
                                Face signature registered
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-100">
                                <ScanFace className="h-3.5 w-3.5" />
                                No face signature – setup for one-tap login
                            </span>
                        )}
                        {faceLockEnabled && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
                                Face Lock enabled
                            </span>
                        )}
                        {!faceScanRegistered && (
                            <button
                                type="button"
                                onClick={() => openSecurity("facelock")}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition"
                            >
                                Setup Face Lock
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <div className='max-w-7xl mx-auto bg-white rounded-2xl my-5 p-8'>
                <h1 className='font-bold text-gray-900 mb-3 text-lg'>Applied Jobs</h1>
                <AppliedJobTable />
            </div>
            {/* Edit Profile model */}
            <EditProfileModal open={open} setOpen={setOpen} />

            {/* Security & Sign-in modal */}
            <SecuritySettings open={securityOpen} setOpen={setSecurityOpen} initialTab={securityInitialTab} />

            {/* View Profile Picture Modal */}
            <Dialog open={viewPic} onOpenChange={setViewPic}>
                <DialogContent className="max-w-xl p-0 overflow-hidden bg-transparent border-none shadow-none flex justify-center" aria-describedby={undefined}>
                    <img 
                        src={user?.profile?.profilePhoto || "https://scontent.fktm8-1.fna.fbcdn.net/v/t39.30808-1/370933388_856168316018959_7064665180837417354_n.jpg?stp=dst-jpg_s200x200_tt6&_nc_cat=100&ccb=1-7&_nc_sid=1d2534&_nc_ohc=pjjcW6v-jooQ7kNvwHZXDHM&_nc_oc=Ado4NAS4b9xBUVTVLBghMFD0aqh6webO-2aCeJNn1yseDkoSv-tb-AqFLEDatynjr3AcUSf2Gy5GHUHLQ9Oeh_Kj&_nc_zt=24&_nc_ht=scontent.fktm8-1.fna&_nc_gid=wzS4oB-rmNFUs3HkRJtfrg&_nc_ss=7b2a8&oh=00_Af7QtbSzehxQvsdw6Do4dBx56fU0Tth3TqLwFFfq7-Lazg&oe=6A179DFE"} alt="Profile Full" className="w-full h-auto max-h-[85vh] object-contain rounded-xl" />
                </DialogContent>
            </Dialog>
        </div>
    )
}
