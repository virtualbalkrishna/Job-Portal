import React, { useState, useEffect, useRef } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "../ui/dialog";

import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { USER_API_ENDPOINT } from "../../utils/data";
import { setUser } from "../../redux/authSlice";
import { toast } from "sonner";

const EditProfileModal = ({ open, setOpen }) => {
    const [loading, setLoading] = useState(false);
    const { user } = useSelector((state) => state.auth);

    const [input, setInput] = useState({
        name: user?.fullname,
        email: user?.email,
        phoneNumber: user?.phoneNumber,
        bio: user?.profile?.bio,
        skills: user?.profile?.skills,
        file: user?.profile?.resume,
    });

    useEffect(() => {
        if (open) {
            if (!isOutsideClick.current) {
                setInput({
                    name: user?.fullname,
                    email: user?.email,
                    phoneNumber: user?.phoneNumber,
                    bio: user?.profile?.bio,
                    skills: user?.profile?.skills,
                    file: user?.profile?.resume,
                });
            }
            isOutsideClick.current = false;
        }
    }, [open, user]);

    const isOutsideClick = useRef(false);
    const dispatch = useDispatch();

    const changeEventHandler = (e) => {
        setInput({ ...input, [e.target.name]: e.target.value });
    };

    const fileChangeHandler = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setInput({ ...input, file });
        }
    };

    const handleProfileChange = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append("fullname", input.name || "");
        formData.append("email", input.email || "");
        formData.append("phoneNumber", input.phoneNumber || "");
        formData.append("bio", input.bio || "");
        formData.append(
            "skills",
            Array.isArray(input.skills) ? input.skills.join(",") : (input.skills || "")
        );
        if (input.file instanceof File) {
            formData.append("file", input.file);
            formData.append("fileType", "resume");
        }

        try {
            setLoading(true);
            const res = await axios.post(`${USER_API_ENDPOINT}/profile/update`, formData, {
                withCredentials: true,
            });
            if (res.data.success) {
                dispatch(setUser(res.data.user));
                toast.success(res.data.message);
                setOpen(false);
            }
        } catch (error) {
            console.error("Profile update failed:", error.response?.data || error.message || error);
            toast.error(error.response?.data?.message || error.message || "Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-[425px]" aria-describedby={undefined} onInteractOutside={() => { isOutsideClick.current = true; }}>
                    <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                    </DialogHeader>

                    {/* Form for editing profile */}
                    <form onSubmit={handleProfileChange}>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="name" className="text-right">
                                    Name
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    value={input.name || ""}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="email" className="text-right">
                                    Email
                                </Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={input.email || ""}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="phone" className="text-right">
                                    Phone
                                </Label>
                                <Input
                                    id="phone"
                                    name="phoneNumber"
                                    type="tel"
                                    value={input.phoneNumber || ""}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="bio" className="text-right">
                                    Bio
                                </Label>
                                <Input
                                    id="bio"
                                    name="bio"
                                    value={input.bio || ""}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="skills" className="text-right">
                                    Skills
                                </Label>
                                <Input
                                    id="skills"
                                    name="skills"
                                    value={Array.isArray(input.skills) ? input.skills.join(", ") : (input.skills || "")}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="resume" className="text-right">
                                    Resume
                                </Label>
                                <Input
                                    id="resume"
                                    name="file"
                                    type="file"
                                    accept="application/pdf"
                                    onChange={fileChangeHandler}
                                    onChange={fileChangeHandler}
                                    className="col-span-3 cursor-pointer"
                                />
                            </div>
                        </div>
                        <DialogFooter className="sm:justify-start">
                            {
                                loading ? (
                                    <Button disabled className="w-full mt-2 bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 font-bold py-2 rounded-md transition-colors">
                                        <span className="mr-2 h-4 w-4 animate-spin inline-block border-2 border-t-2 border-t-white border-white/30 rounded-full"></span>
                                        Please wait...
                                    </Button>
                                ) : (
                                    <Button type="submit" className="w-full mt-2 bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 font-bold py-2 rounded-md transition-colors">Save</Button>
                                )
                            }
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default EditProfileModal;