import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const TermsOfService = () => {
  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8 text-gray-800">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
            Terms of <span className="text-blue-600">Service</span>
          </h1>
          <p className="mt-4 text-lg text-gray-500">
            Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        <div className="prose prose-blue max-w-none space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Agreement to Terms</h2>
            <p className="leading-relaxed text-gray-600">
              By accessing and using Job Portal, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you must not use our website or services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. User Accounts</h2>
            <p className="leading-relaxed text-gray-600 mb-3">
              When you create an account with us, you must provide accurate, complete, and current information. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>You are responsible for safeguarding your password.</li>
              <li>You must notify us immediately of any breach of security or unauthorized use of your account.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Prohibited Activities</h2>
            <p className="leading-relaxed text-gray-600">
              You agree not to use the Service for any unlawful purpose or in any way that interrupts, damages, or impairs the service. This includes uploading malicious code, impersonating others, or scraping data without permission.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Intellectual Property</h2>
            <p className="leading-relaxed text-gray-600">
              The Service and its original content, features, and functionality are and will remain the exclusive property of Job Portal and its licensors. The Service is protected by copyright, trademark, and other laws of both the Nepal and foreign countries.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Termination</h2>
            <p className="leading-relaxed text-gray-600">
              We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Changes to Terms</h2>
            <p className="leading-relaxed text-gray-600">
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. By continuing to access or use our Service after those revisions become effective, you agree to be bound by the revised terms.
            </p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default TermsOfService;
