import React from 'react';
import { Globe } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-neutral-900 bg-[#141414] py-12 px-4 md:px-12 text-neutral-500 text-xs">
      <div className="max-w-5xl mx-auto space-y-6">
        <p className="text-sm">Questions? Call 1-800-019-1234 (Toll-Free)</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="space-y-3 flex flex-col">
            <a href="#" className="hover:underline">FAQ</a>
            <a href="#" className="hover:underline">Investor Relations</a>
            <a href="#" className="hover:underline">Privacy</a>
            <a href="#" className="hover:underline">Speed Test</a>
          </div>

          <div className="space-y-3 flex flex-col">
            <a href="#" className="hover:underline">Help Center</a>
            <a href="#" className="hover:underline">Jobs</a>
            <a href="#" className="hover:underline">Cookie Preferences</a>
            <a href="#" className="hover:underline">Legal Notices</a>
          </div>

          <div className="space-y-3 flex flex-col">
            <a href="#" className="hover:underline">Account</a>
            <a href="#" className="hover:underline">Ways to Watch</a>
            <a href="#" className="hover:underline">Corporate Information</a>
            <a href="#" className="hover:underline">Only on Netflix</a>
          </div>

          <div className="space-y-3 flex flex-col">
            <a href="#" className="hover:underline">Media Center</a>
            <a href="#" className="hover:underline">Terms of Use</a>
            <a href="#" className="hover:underline">Contact Us</a>
          </div>
        </div>

        {/* Language selector button */}
        <div className="pt-2">
          <button className="border border-neutral-700 rounded px-3 py-1.5 flex items-center space-x-2 text-neutral-400 hover:text-white">
            <Globe className="w-3.5 h-3.5" />
            <span>English</span>
          </button>
        </div>

        <p className="text-neutral-600 text-[11px] pt-2">
          Netflix Clone • Built with Node.js, Express & React • For demonstration purposes
        </p>
      </div>
    </footer>
  );
}
