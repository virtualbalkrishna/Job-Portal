import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const CookiesSettings = () => {
  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8 text-gray-800">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
            Cookies <span className="text-blue-600">Settings</span>
          </h1>
          <p className="mt-4 text-lg text-gray-500">
            Manage how Job Portal uses cookies on your device.
          </p>
        </div>

        <div className="prose prose-blue max-w-none space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">What Are Cookies?</h2>
            <p className="leading-relaxed text-gray-600">
              Cookies are small text files that are placed on your computer or mobile device when you visit a website. They are widely used to make websites work more efficiently and provide information to the owners of the site.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage Your Cookie Preferences</h2>
            
            <div className="space-y-6">
              {/* Essential Cookies */}
              <div className="flex items-start justify-between border-b border-gray-100 pb-6">
                <div className="pr-8">
                  <h3 className="text-lg font-semibold text-gray-900">Strictly Necessary Cookies</h3>
                  <p className="text-gray-600 mt-1 text-sm">
                    These cookies are essential for the website to function properly. They enable basic functions like page navigation and access to secure areas of the website. The website cannot function without these cookies.
                  </p>
                </div>
                <div className="flex-shrink-0 pt-1">
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800">
                    Always Active
                  </span>
                </div>
              </div>

              {/* Analytics Cookies */}
              <div className="flex items-start justify-between border-b border-gray-100 pb-6">
                <div className="pr-8">
                  <h3 className="text-lg font-semibold text-gray-900">Performance & Analytics Cookies</h3>
                  <p className="text-gray-600 mt-1 text-sm">
                    These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our site. They help us to know which pages are the most and least popular.
                  </p>
                </div>
                <div className="flex-shrink-0 pt-1">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>

              {/* Marketing Cookies */}
              <div className="flex items-start justify-between pb-2">
                <div className="pr-8">
                  <h3 className="text-lg font-semibold text-gray-900">Marketing Cookies</h3>
                  <p className="text-gray-600 mt-1 text-sm">
                    These cookies may be set through our site by our advertising partners. They may be used by those companies to build a profile of your interests and show you relevant adverts on other sites.
                  </p>
                </div>
                <div className="flex-shrink-0 pt-1">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
            
            <div className="mt-8 flex justify-end">
              <button className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">
                Save Preferences
              </button>
            </div>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CookiesSettings;
