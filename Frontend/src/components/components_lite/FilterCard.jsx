import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearJobFilters, setJobFilters } from '@/redux/jobSlice';

const filterData = [
    {
        filterKey: "location",
        filterType: "Location",
        array: ["Kathmandu", "Lalitpur", "Kirtipur", "Dolakha", "Bhaktapur", "Pokhara", "Biratnagar", "Janakpur", "Butwal", "Dharan", "Hetauda", "Lumbini", "Chitwan", "Surkhet", "Dhangadhi", "Baglung", "Myagdi", "Jajarkot", "Jumla", "Dolpa", "Mustang", "Remote"],
    },
    {
        filterKey: "industry",
        filterType: "Industry",
        array: ["IT", "Engineering", "Management", "Finance", "Education", "Healthcare", "Hospitality", "Marketing", "Sales", "Customer Service", "Human Resources", "Operations", "Logistics", "Construction", "Agriculture", "Manufacturing", "Energy", "Telecommunications", "Media", "Entertainment"],
    },
    {
        filterKey: "experience",
        filterType: "Experience",
        array: ["Fresher", "0-3 years", "3-5 years", "5-10 years", "10+ years"],
    },
    {
        filterKey: "salaryRange",
        filterType: "Salary Range",
        array: ["0-5 LPA", "5-10 LPA", "10-15 LPA", "15-20 LPA", "20+ LPA"],
    }
];

const ToggleRadio = ({ selected, label, onToggle }) => (
    <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center space-x-3 rounded-md px-1 py-1 text-left hover:bg-gray-50"
    >
        <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                selected ? "border-gray-900 bg-gray-900" : "border-gray-400 bg-white"
            }`}
        >
            {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
        </span>
        <span className="text-sm font-medium text-gray-600">{label}</span>
    </button>
);

const FilterCard = () => {
    const dispatch = useDispatch();
    const filters = useSelector((store) => store.job.filters);

    const handleFilterToggle = (filterKey, value) => {
        const current = filters[filterKey];
        dispatch(
            setJobFilters({
                [filterKey]: current === value ? "" : value,
            })
        );
    };

    const hasActiveFilters = Object.values(filters).some(Boolean);
    const showAllJobs = !hasActiveFilters;

    const handleShowAllJobs = () => {
        dispatch(clearJobFilters());
    };

    return (
        <div className="w-full bg-white p-4 rounded-md border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h1 className='text-xl font-bold text-gray-800'>Filter Jobs</h1>
            </div>
            <hr className='bg-gray-200 mb-4' />

            <div className="mb-6">
                <button
                    type="button"
                    onClick={handleShowAllJobs}
                    className={`w-full flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                        showAllJobs
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50/50"
                    }`}
                >
                    <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            showAllJobs ? "border-blue-600 bg-blue-600" : "border-gray-400"
                        }`}
                    >
                        {showAllJobs && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                    </span>
                    All Jobs
                </button>
                <p className="mt-2 text-xs text-gray-500">
                    Show every job. Click a filter again to cancel it.
                </p>
            </div>

            <hr className="mb-5 border-gray-100" />

            {filterData.map((data, index) => (
                <div key={data.filterKey} className="mb-6">
                    <h2 className='text-lg font-semibold text-gray-900 mb-3'>{data.filterType}</h2>

                    <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                        {data.array.map((item, idx) => {
                            const selected = filters[data.filterKey] === item;
                            return (
                                <ToggleRadio
                                    key={`${data.filterKey}-${idx}`}
                                    selected={selected}
                                    label={item}
                                    onToggle={() => handleFilterToggle(data.filterKey, item)}
                                />
                            );
                        })}
                    </div>
                    {index !== filterData.length - 1 && <hr className="mt-5 border-gray-100" />}
                </div>
            ))}
        </div>
    );
};

export default FilterCard;
