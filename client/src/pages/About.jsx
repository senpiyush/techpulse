
import { useState } from "react";
import {
  Mail,
  MessageSquare,
  Send,
  Zap,
  Target,
  Eye,
  Newspaper,
  Users,
} from "lucide-react";

export default function About() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    setSubmitted(true);

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <div className="min-h-screen bg-[#080d18] text-white">
      {/* Hero Section */}
      <section className="px-6 py-20 text-center">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-400">
            <Zap size={16} />
            About TechPulse
          </div>

          <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl">
            Stay Ahead in the
            <span className="text-cyan-400"> World of Technology</span>
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-8 text-gray-400 md:text-lg">
            TechPulse is a technology news platform that helps readers
            discover the latest updates, innovations, trends and insights
            from the ever-changing world of technology.
          </p>
        </div>
      </section>

      {/* About Section */}
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-12 md:grid-cols-2 md:items-center">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Who We Are
          </p>

          <h2 className="mb-6 text-3xl font-bold md:text-4xl">
            Technology Made Easier to Understand
          </h2>

          <p className="mb-5 leading-8 text-gray-400">
            Technology is evolving every day. From Artificial Intelligence
            and Web Development to Cybersecurity, Cloud Computing and
            Startups, there is always something new to explore.
          </p>

          <p className="leading-8 text-gray-400">
            TechPulse brings technology-related stories together in one
            place, making it easier for readers to explore important
            developments and stay informed.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#101827] p-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
            <Newspaper size={28} />
          </div>

          <h3 className="mb-4 text-2xl font-bold">
            Discover. Explore. Stay Updated.
          </h3>

          <p className="leading-8 text-gray-400">
            Explore technology news, discover trending topics and get
            article recommendations based on your reading interests.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#080d18] p-4">
              <Zap className="mb-3 text-cyan-400" size={24} />
              <p className="font-semibold">Latest Updates</p>
              <p className="mt-1 text-sm text-gray-500">
                Technology news
              </p>
            </div>

            <div className="rounded-xl bg-[#080d18] p-4">
              <Users className="mb-3 text-cyan-400" size={24} />
              <p className="font-semibold">Personalized Feed</p>
              <p className="mt-1 text-sm text-gray-500">
                Reader interests
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Our Purpose
          </p>

          <h2 className="text-3xl font-bold md:text-4xl">
            Mission & Vision
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#101827] p-8">
            <Target className="mb-5 text-cyan-400" size={32} />

            <h3 className="mb-4 text-2xl font-bold">Our Mission</h3>

            <p className="leading-8 text-gray-400">
              To make technology news accessible and understandable
              by bringing useful updates, stories and insights together
              on a single platform.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101827] p-8">
            <Eye className="mb-5 text-cyan-400" size={32} />

            <h3 className="mb-4 text-2xl font-bold">Our Vision</h3>

            <p className="leading-8 text-gray-400">
              To create a reader-focused technology platform where
              people can discover relevant stories and explore the
              latest developments in technology.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Get In Touch
          </p>

          <h2 className="text-3xl font-bold md:text-4xl">
            Contact Us
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-400">
            Have a question, suggestion or feedback? Send us a message.
            We would love to hear from you.
          </p>
        </div>

        <div className="grid gap-10 md:grid-cols-2">
          {/* Contact Information */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#101827] p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                <Mail size={24} />
              </div>

              <h3 className="mb-2 text-xl font-bold">Email Us</h3>

              <p className="text-sm leading-7 text-gray-400">
                Have questions or feedback? Use our contact form
                to reach the TechPulse team.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#101827] p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                <MessageSquare size={24} />
              </div>

              <h3 className="mb-2 text-xl font-bold">Share Feedback</h3>

              <p className="text-sm leading-7 text-gray-400">
                Your suggestions and feedback can help us improve
                the reading experience.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-white/10 bg-[#101827] p-6 md:p-8"
          >
            <h3 className="mb-6 text-2xl font-bold">
              Send a Message
            </h3>

            <div className="mb-5">
              <label className="mb-2 block text-sm text-gray-300">
                Your Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
                className="w-full rounded-lg border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              />
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-sm text-gray-300">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="w-full rounded-lg border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              />
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-sm text-gray-300">
                Subject
              </label>

              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Enter subject"
                required
                className="w-full rounded-lg border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              />
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-sm text-gray-300">
                Message
              </label>

              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message..."
                rows={5}
                required
                className="w-full resize-none rounded-lg border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 font-semibold text-[#080d18] transition hover:bg-cyan-300"
            >
              Send Message
              <Send size={18} />
            </button>

            {submitted && (
              <p className="mt-4 text-center text-sm text-green-400">
                Form submitted in demo mode. Backend connection is
                required to send your message.
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
