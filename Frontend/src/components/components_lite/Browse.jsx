import React from 'react'
import Navbar from './Navbar'
import Job from './Job'
import { useSelector } from 'react-redux'
import useGetAllJobs from '@/hooks/useGetAllJobs'
import { useNavigate } from 'react-router-dom'
import { Button } from '../ui/button'
import { ArrowLeft } from 'lucide-react'

const Browse = () => {
  useGetAllJobs();
  const { allJobs, searchedQuery } = useSelector((store) => store.job);
  const navigate = useNavigate();

  return (
    <div className="bg-gray-100 w-full my-10 gap-2">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4">
        <Button
          onClick={() => navigate(-1)}
          variant="outline"
          className="mb-4 flex items-center gap-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-600 transition-all duration-300"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Button>
        <h1 className='text-2xl font-bold my-10'>
          Search results ({searchedQuery ? allJobs.length : 0})
          {searchedQuery && <span className="text-gray-500 text-lg ml-2">for "{searchedQuery}"</span>}
        </h1>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5'>
          {!searchedQuery ? (
            <p className="text-gray-500 col-span-3 text-center py-10">Please use the search bar or select a category to view specific jobs.</p>
          ) : allJobs.length <= 0 ? (
            <p className="text-gray-500 col-span-3 text-center py-10">No jobs found matching your search.</p>
          ) : (
            allJobs.map((job, index) => (
              <Job key={job._id || index} job={job} />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Browse;
