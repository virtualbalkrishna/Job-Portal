import React from 'react'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Button } from '@/components/ui/button'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { setSearchedQuery } from '@/redux/jobSlice'

// Category related to computer science
const Category = [
  "Frontend Developer",
  "Backend Developer",
  "Yoga Teacher",
  "Data Science",
  "Graphic Designer",
  "FullStack Developer",
  "MERN Stack Developer",
  "PYTHON Stack Developer",
  "Software Engineer",
  "Data Scientist",
  "AI Engineer",
  "Machine Learning Engineer",
  "React Developer",
  "Node.js Developer",
  "Angular Developer",
  "Vue.js Developer",
  "Python Developer",
  "Java Developer",
  "C++ Developer",
  "C# Developer",
  "PHP Developer",
  "Ruby Developer",
  "Swift Developer",
  "Kotlin Developer",
  "TypeScript Developer",
  "React Native Developer",
  "Flutter Developer",
  "Express.js Developer",
  "Django Developer",
  "Flask Developer",
  "Laravel Developer",
  "Spring Developer",
  "Hibernate Developer",
  "SQL Developer",
  "NoSQL Developer",
  "MongoDB Developer",
  "PostgreSQL Developer",
  "MySQL Developer",
  "Oracle Developer",
  "Git Developer",
  "GitHub Developer",
  "GitLab Developer",
  "Bitbucket Developer",
  "Jira Developer",
  "Jenkins Developer",
  "Docker Developer",
  "Kubernetes Developer",
  "AWS Developer",
  "Azure Developer",
  "GCP Developer",
  "Firebase Developer",
  "GraphQL Developer",
  "REST API Developer",
  "SOAP API Developer",
  "Microservices Developer",
  "Serverless Developer",
  "Web Developer",
  "Mobile Developer",
  "Desktop Developer",
  "Game Developer",
  "UI Developer",
  "UX Developer",
  "UI/UX Developer",
  "Project Manager",
  "Product Manager",
  "Scrum Master",
  "Agile Coach",
  "Business Analyst",
  "QA Engineer",
  "Manual Tester",
  "Automation Tester",
  "Performance Tester",
  "Security Tester",
  "Penetration Tester",
  "Ethical Hacker",
  "Cloud Engineer",
  "DevOps Engineer",
  "Site Reliability Engineer",
  "Data Engineer",
  "Big Data Engineer",
  "BI Developer",
  "Data Analyst",
  "Machine Learning Engineer",
  "AI Engineer",
  "Robotics Engineer",
  "Embedded Systems Engineer",
  "Firmware Engineer",
  "IoT Developer",
  "Blockchain Developer",
  "AR/VR Developer",
  "Unity Developer",
  "Unreal Engine Developer",
  "Game Designer",
  "Game Artist",
  "Game Animator",
  "Game Writer",
  "Game Producer",
  "Game Tester",
  "Game Developer",
]

function Categories() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleCategoryClick = (category) => {
    dispatch(setSearchedQuery(category));
    navigate("/browse");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-3xl font-extrabold text-gray-900">
          Explore by <span className="text-blue-600">category</span>
        </h2>
        <p className="text-gray-500">
          Tap a role to browse matching openings instantly
        </p>
      </div>
      <div className="relative mx-auto my-8 max-w-5xl rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50/80 via-white to-indigo-50/80 p-6 shadow-sm">
        <Carousel className="w-full">
          <CarouselContent>
            {Category.map((item, index) => (
              <CarouselItem
                key={index}
                className="flex justify-center md:basis-1/2 lg:basis-1/3"
              >
                <Button
                  variant="outline"
                  className="rounded-full border-blue-200 bg-white px-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-600 hover:text-white"
                  onClick={() => handleCategoryClick(item)}
                >
                  {item}
                </Button>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="border-blue-200 bg-white shadow-md" />
          <CarouselNext className="border-blue-200 bg-white shadow-md" />
        </Carousel>
      </div>
    </div>
  )
}

export default Categories