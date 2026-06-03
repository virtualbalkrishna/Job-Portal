import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { FaFacebook, FaTwitter, FaLinkedin, FaYoutube, FaGithub } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

const Footer = () => {
    return (
        <footer className="bg-gray-900 text-white mt-20">
            <div className="max-w-7xl mx-auto px-4 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                    {/* Brand and About */}
                    <div>
                        <div className="mb-6">
                            <BrandLogo size="md" animated linkToHome display="full" />
                        </div>
                        <p className="text-gray-400 mb-6 leading-relaxed">
                            Connecting top talent with the best companies. Your dream job is just a click away.
                            Join thousands of job seekers and employers on our platform today.
                        </p>
                        <div className="flex gap-3">
                            <a href="https://www.facebook.com/balkrishna.thami.712/" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-gray-800 text-gray-300 hover:bg-blue-600 hover:text-white transition-all duration-300">
                                <FaFacebook className="h-5 w-5" />
                            </a>
                            <a href="#" className="p-2 rounded-full bg-gray-800 text-gray-300 hover:bg-blue-400 hover:text-white transition-all duration-300">
                                <FaTwitter className="h-5 w-5" />
                            </a>
                            <a href="https://www.youtube.com/@balkrishnathami8963" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-gray-800 text-gray-300 hover:bg-red-600 hover:text-white transition-all duration-300">
                                <FaYoutube className="h-5 w-5" />
                            </a>
                            <a href="https://www.linkedin.com/in/balkrishna-thami-852362293/" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-gray-800 text-gray-300 hover:bg-blue-700 hover:text-white transition-all duration-300">
                                <FaLinkedin className="h-5 w-5" />
                            </a>
                            <a href="https://github.com/virtualbalkrishna" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-gray-800 text-gray-300 hover:bg-gray-600 hover:text-white transition-all duration-300">
                                <FaGithub className="h-5 w-5" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h2 className="text-lg font-semibold text-white mb-6 uppercase tracking-wider">Quick Links</h2>
                        <ul className="space-y-4">
                            <li><a href="#" className="text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-2">
                              <span className="h-1 w-1 bg-blue-500 rounded-full"></span> Home</a></li>
                            <li><Link to="/Creator" className="text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-2">
                              <span className="h-1 w-1 bg-blue-500 rounded-full"></span> About Us</Link></li>
                            <li><a href="#" className="text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-2">
                              <span className="h-1 w-1 bg-blue-500 rounded-full"></span> Find Jobs</a></li>
                            <li><a href="#" className="text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-2">
                              <span className="h-1 w-1 bg-blue-500 rounded-full"></span> Post a Job</a></li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h2 className="text-lg font-semibold text-white mb-6 uppercase tracking-wider">Support</h2>
                        <ul className="space-y-4">
                            <li><a href="#" className="text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-2">
                              <span className="h-1 w-1 bg-blue-500 rounded-full"></span> Help Center</a></li>
                            <li><Link to="/terms-of-service" className="text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-2">
                              <span className="h-1 w-1 bg-blue-500 rounded-full"></span> Terms of Service</Link></li>
                            <li><Link to="/privacy-policy" className="text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-2">
                              <span className="h-1 w-1 bg-blue-500 rounded-full"></span> Privacy Policy</Link></li>
                            <li><a href="#" className="text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-2">
                              <span className="h-1 w-1 bg-blue-500 rounded-full"></span> FAQ</a></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h2 className="text-lg font-semibold text-white mb-6 uppercase tracking-wider">Contact Us</h2>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3 text-gray-400">
                                <MapPin className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                                <span>123 Job Street, Tech City, Nepal 44600</span>
                            </li>
                            <li className="flex items-center gap-3 text-gray-400">
                                <Phone className="h-5 w-5 text-blue-500 shrink-0" />
                                <span>+977 123-456-7890</span>
                            </li>
                            <li className="flex items-center gap-3 text-gray-400">
                                <Mail className="h-5 w-5 text-blue-500 shrink-0" />
                                <span>support@jobportal.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="border-t border-gray-800 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center">
                    <div className="text-gray-500 text-sm mb-4 md:mb-0 text-center md:text-left">
                        <p>&copy; {new Date().getFullYear()} Balay Job Portal. All rights reserved.</p>
                        <p className="mt-1">Powered by <a href="https://balkrishnathami.com.np/" target="_blank" rel="noopener noreferrer" className="text-blue-500 font-semibold hover:underline">Balkrishna Thami</a></p>
                    </div>
                    <div className="flex space-x-6 text-sm text-gray-500">
                        <Link to="/privacy-policy" className="hover:text-blue-500 transition-colors">Privacy Policy</Link>
                        <Link to="/terms-of-service" className="hover:text-blue-500 transition-colors">Terms of Service</Link>
                        <Link to="/cookies-settings" className="hover:text-blue-500 transition-colors">Cookies Settings</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;