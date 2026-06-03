import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const PrivacyPolicy = () => {
  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8 text-gray-800">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
          Privacy <span className="text-blue-600">Policy</span>
        </h1>
        <p className="mt-4 text-lg text-gray-500">
          Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      <div className="prose prose-blue max-w-none space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Introduction</h2>
          <p className="leading-relaxed text-gray-600">
            Welcome to Job Portal. We are committed to protecting your personal information and your right to privacy. If you have any questions or concerns about this privacy notice or our practices with regard to your personal information, please contact us.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Information We Collect</h2>
          <p className="leading-relaxed text-gray-600 mb-3">
            We collect personal information that you voluntarily provide to us when you register on the website, express an interest in obtaining information about us or our products and services, when you participate in activities on the website, or otherwise when you contact us.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-600">
            <li><strong>Personal Info Provided by You:</strong> We collect names, phone numbers, email addresses, mailing addresses, job titles, usernames, passwords, contact preferences, contact or authentication data, and other similar information.</li>
            <li><strong>Information automatically collected:</strong> We automatically collect certain information when you visit, use, or navigate the website. This information does not reveal your specific identity (like your name or contact information) but may include device and usage information, such as your IP address, browser and device characteristics.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">3. How We Use Your Information</h2>
          <p className="leading-relaxed text-gray-600 mb-3">
            We process your information for purposes based on legitimate business interests, the fulfillment of our contract with you, compliance with our legal obligations, and/or your consent. We use the information we collect or receive:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-600">
            <li>To facilitate account creation and logon process.</li>
            <li>To send you marketing and promotional communications.</li>
            <li>To fulfill and manage your orders and job applications.</li>
            <li>To protect our Services from fraudulent activities.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Will Your Information Be Shared With Anyone?</h2>
          <p className="leading-relaxed text-gray-600">
            We only share information with your consent, to comply with laws, to provide you with services, to protect your rights, or to fulfill business obligations. We may share your data with third-party vendors, service providers, contractors, or agents who perform services for us or on our behalf and require access to such information to do that work.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Do We Use Cookies and Other Tracking Technologies?</h2>
          <p className="leading-relaxed text-gray-600">
            We may use cookies and similar tracking technologies (like web beacons and pixels) to access or store information. Specific information about how we use such technologies and how you can refuse certain cookies is set out in our Cookie Notice.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">6. How Long Do We Keep Your Information?</h2>
          <p className="leading-relaxed text-gray-600">
            We will only keep your personal information for as long as it is necessary for the purposes set out in this privacy notice, unless a longer retention period is required or permitted by law (such as tax, accounting, or other legal requirements).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">7. How Do We Keep Your Information Safe?</h2>
          <p className="leading-relaxed text-gray-600">
            We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, despite our safeguards and efforts to secure your information, no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Contact Us</h2>
          <p className="leading-relaxed text-gray-600">
            If you have questions or comments about this notice, you may email us at support@jobportal.com or by post to:
          </p>
          <address className="mt-4 text-gray-600 not-italic">
            <strong>Job Portal</strong><br />
            123 Job Street<br />
            Tech City, Nepal 44600
          </address>
        </section>
      </div>
    </div>
    <Footer />
    </div>
  );
};

export default PrivacyPolicy;
