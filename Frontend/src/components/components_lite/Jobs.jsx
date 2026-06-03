import React, { useEffect, useMemo } from 'react';

import Navbar from './Navbar';

import FilterCard from './FilterCard';

import Job from './Job';

import { useDispatch, useSelector } from 'react-redux';
import { setSearchedQuery } from '@/redux/jobSlice';

import useGetAllJobs from '@/hooks/useGetAllJobs';

import { filterJobs } from '@/utils/filterJobs';



const Jobs = () => {

    const dispatch = useDispatch();
    const { loading } = useGetAllJobs();

    const { allJobs, filters } = useSelector((store) => store.job);

    useEffect(() => {
        // Ensure Jobs page always shows full list (not last searched keyword).
        dispatch(setSearchedQuery(""));
    }, [dispatch]);



    const filteredJobs = useMemo(

        () => filterJobs(allJobs, filters),

        [allJobs, filters]

    );



    const hasActiveFilters = Object.values(filters).some(Boolean);



    return (

        <div className="bg-gray-50 min-h-screen">

            <Navbar />

            <div className='max-w-7xl mx-auto mt-5 px-4 sm:px-8'>

                <div className='flex flex-col md:flex-row gap-5'>

                    <div className='w-full md:w-[20%]'>

                        <FilterCard />

                    </div>



                    {loading && allJobs.length === 0 ? (

                        <p className='text-center w-full text-gray-500 font-medium text-lg mt-10'>

                            Loading jobs...

                        </p>

                    ) : filteredJobs.length <= 0 ? (

                        <span className='text-center w-full text-gray-500 font-medium text-lg mt-10'>

                            {hasActiveFilters

                                ? 'No jobs match your filters. Click the same filter again to cancel it, or choose All Jobs.'

                                : 'No Jobs Found'}

                        </span>

                    ) : (

                        <div className='flex-1 h-[88vh] overflow-y-auto pb-5 pr-2'>

                            <p className="text-sm text-gray-600 mb-4">

                                {hasActiveFilters

                                    ? `Showing ${filteredJobs.length} of ${allJobs.length} jobs`

                                    : `All Jobs (${allJobs.length})`}

                            </p>

                            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>

                                {filteredJobs.map((job) => (

                                    <Job key={job._id} job={job} />

                                ))}

                            </div>

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

};



export default Jobs;

