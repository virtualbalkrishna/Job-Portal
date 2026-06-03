import React from "react";
import {
  Search,
  ShieldCheck,
  Zap,
  LayoutDashboard,
  MapPin,
  Bell,
} from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Smart job search",
    description:
      "Search by role, skill, location, or company and find openings that match you in seconds.",
    color: "from-blue-500 to-blue-600",
  },
  {
    icon: ShieldCheck,
    title: "Verified recruiters",
    description:
      "Every job post is tied to a registered company and recruiter you can trust.",
    color: "from-indigo-500 to-indigo-600",
  },
  {
    icon: Zap,
    title: "One-click apply",
    description:
      "Students apply with a single click — no long forms for every application.",
    color: "from-violet-500 to-violet-600",
  },
  {
    icon: LayoutDashboard,
    title: "Recruiter dashboard",
    description:
      "Post jobs, manage companies, and review applicants from one clean admin panel.",
    color: "from-cyan-500 to-cyan-600",
  },
  {
    icon: MapPin,
    title: "Jobs across Nepal",
    description:
      "Remote, on-site, and hybrid roles from Kathmandu to Dolakha and beyond.",
    color: "from-teal-500 to-teal-600",
  },
  {
    icon: Bell,
    title: "Fresh listings daily",
    description:
      "New opportunities added regularly so you never miss the latest openings.",
    color: "from-orange-500 to-orange-600",
  },
];

const HomeFeatures = () => {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
            Why Balay Job Portal
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Everything you need to{" "}
            <span className="text-blue-600">hire & get hired</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-gray-500">
            Built for BCA students, recruiters, and companies — simple, fast, and
            made for Nepal&apos;s job market.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="group rounded-2xl border border-gray-100 bg-gray-50/80 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-100 hover:bg-white hover:shadow-lg hover:shadow-blue-100/40"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} text-white shadow-md transition group-hover:scale-110`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-gray-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HomeFeatures;
