import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import {
  MapPin,
  GraduationCap,
  Code2,
  Sparkles,
  Heart,
  Palette,
  Layers,
} from "lucide-react";

const BALKRISHNA_PHOTO = "/team/balkrishna-thami.png";

const aboutParagraphs = [
  "Balkrishna Thami is a passionate BCA student, yoga instructor, and web development enthusiast from Dolakha, Nepal. He is currently pursuing a Bachelor of Computer Application (BCA) while actively working on modern web development projects and improving his technical skills in the MERN stack.",
  "Alongside his academic journey, he also works as a yoga teacher, where he guides students in yoga practices, breathing techniques, and wellness activities. His interest in discipline, personal growth, and technology helps him balance both education and professional life.",
  "He has developed multiple frontend and full-stack projects, including job portal systems, and continuously explores modern AI-powered development tools such as Cursor, Antigravity, and React-based technologies.",
  "With strong interest in technology, problem-solving, and self-improvement, Balkrishna continues learning new skills in web development, software testing, and modern digital tools to build a successful career in the IT field.",
];

const skillTags = [
  "MERN Stack",
  "React",
  "Node.js",
  "Yoga Instruction",
  "BCA Student",
  "Job Portal",
  "AI Tools",
];

const teamMembers = [
  {
    name: "Balkrishna Thami",
    regNo: "BCA — Project Lead",
    role: "Full Stack Developer",
    initials: "BT",
    image: BALKRISHNA_PHOTO,
    icon: Code2,
  },
  {
    name: "Sundar Pichai",
    regNo: "BCA — Team Member",
    role: "UI/UX Designer",
    initials: "KK",
    image: "/team/kripa-kripa.png",
    icon: Palette,
  },
  {
    name: "Mark Zuckerberg",
    regNo: "BCA — Team Member",
    role: "Developer",
    initials: "XY",
    image: "/team/xyz.png",
    icon: Layers,
  },
];

const TeamCard = ({ member }) => {
  const Icon = member.icon;
  return (
    <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg shadow-gray-200/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-100/60">
      <div className="relative h-80 overflow-hidden bg-gray-100">
        <img
          src={member.image}
          alt={member.name}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <span className="absolute bottom-4 right-4 rounded-full bg-white/90 p-2 text-gray-800 shadow-md">
          <Icon className="size-5" />
        </span>
      </div>
      <div className="space-y-1 px-6 py-5 text-center">
        <h3 className="text-xl font-bold text-gray-900">{member.name}</h3>
        <p className="text-sm text-gray-500">{member.regNo}</p>
        <p className="text-sm font-semibold text-blue-600">{member.role}</p>
      </div>
    </article>
  );
};

const Creator = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-violet-800 px-4 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-4xl text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
            <Sparkles className="size-4" />
            Balay Job Portal
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            About Us
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-100">
            Meet the creator and the team behind this job portal — built with
            passion in Nepal.
          </p>
        </div>
      </section>

      {/* Founder / About profile */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl shadow-gray-200/60">
          <div className="grid gap-0 lg:grid-cols-[360px_1fr]">
            <div className="relative flex min-h-[380px] flex-col items-center justify-end overflow-hidden bg-gradient-to-br from-slate-800 via-indigo-900 to-blue-900 p-6 text-white lg:min-h-[480px]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(99,102,241,0.35),transparent_55%)]" />
              <img
                src={BALKRISHNA_PHOTO}
                alt="Balkrishna Thami"
                className="relative z-10 h-72 w-full max-w-[280px] rounded-2xl object-cover object-top shadow-2xl ring-4 ring-white/20 sm:h-80"
              />
              <div className="relative z-10 mt-6 flex flex-wrap justify-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                  <MapPin className="size-3.5" />
                  Dolakha, Nepal
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                  <GraduationCap className="size-3.5" />
                  BCA Student
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                  <Heart className="size-3.5" />
                  Yoga Instructor
                </span>
              </div>
            </div>

            <div className="p-8 sm:p-10 lg:p-12">
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                Creator Profile
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
                Balkrishna Thami
              </h2>
              <div className="mt-6 space-y-4 text-gray-600 leading-relaxed">
                {aboutParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-2">
                {skillTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Developers and Designers */}
      <section className="border-t border-gray-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Developers and Designers
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-gray-500">
              The talented team who designed, developed, and brought Balay Job
              Portal to life.
            </p>
            <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-gradient-to-r from-blue-600 to-violet-600" />
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => (
              <TeamCard key={member.name} member={member} />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Creator;
