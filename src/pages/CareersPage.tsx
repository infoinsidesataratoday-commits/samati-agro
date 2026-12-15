import React, { useState } from 'react';
import { Briefcase, CheckCircle2, GraduationCap, MapPin, Send } from 'lucide-react';
import { useCms } from '../lib/cmsStore';
import { ASSET_IMAGES } from '../lib/seedData';
import { EMAIL_PATTERN } from '../lib/types';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { SeoHead } from '../components/ui/SeoHead';

export const CareersPage: React.FC = () => {
  const { jobs, submitApplication } = useCms();
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id || '');
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    if (applicantName.trim().length < 2) {
      setStatus('error');
      setFeedback('Please enter your full name.');
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus('error');
      setFeedback('Please provide a valid email address.');
      return;
    }
    if (coverNote.trim().length < 10) {
      setStatus('error');
      setFeedback('Please share a brief cover note (at least 10 characters).');
      return;
    }

    setStatus('submitting');
    setFeedback('');
    try {
      const res = await submitApplication({
        jobId: selectedJob.id,
        jobTitle: selectedJob.title,
        applicantName,
        email,
        phone,
        experienceSummary,
        coverNote,
      });
      setStatus('success');
      setFeedback(`Application submitted (Reference: ${res.id}). Our HR desk will review your profile.`);
      setApplicantName('');
      setEmail('');
      setPhone('');
      setExperienceSummary('');
      setCoverNote('');
    } catch (err) {
      setStatus('error');
      setFeedback(
        err instanceof Error ? err.message : 'Unable to submit application right now.'
      );
    }
  };

  return (
    <div>
      <SeoHead
        route="/careers"
        defaultTitle="Careers & Internships | SAMATI AGRO GROUP"
        defaultDescription="Explore career openings, agribusiness internships, and company culture at Samati Agro Group."
      />
      <PageHeroBanner
        kicker="Careers"
        title="Build Your Career in Sustainable Global Agriculture"
        subtitle="Join agronomy specialists, food safety analysts, cold-chain engineers, and international trade coordinators."
        imageUrl={ASSET_IMAGES.qualityLab}
        imageAlt="Samati Agro Group team and quality laboratory"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-16">
        {/* Culture & Internship Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-2.5">
            <Briefcase className="w-6 h-6 text-[#0B5D3B]" />
            <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
              Company Culture & Field Ownership
            </h2>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              We value disciplined execution, mutual respect across farm and corporate teams, and
              continuous technical learning in food safety and sustainable agri-operations.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-2.5">
            <GraduationCap className="w-6 h-6 text-[#0B5D3B]" />
            <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
              Early-Career & Agronomy Internships
            </h2>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              Structured seasonal internships place agriculture, food-tech, and supply-chain
              graduates alongside collection-hub and export-desk mentors.
            </p>
          </div>
        </div>

        {/* Open Positions + Application Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-editorial text-3xl font-bold text-[#073B26]">
              Active Openings ({jobs.length})
            </h2>
            {jobs.map((job) => (
              <div
                key={job.id}
                className={`rounded-2xl border p-6 transition-colors ${
                  selectedJob?.id === job.id
                    ? 'bg-[#062C1E] text-white border-[#C59B43]'
                    : 'bg-white text-[#0C1F17] border-[#0B462E]/12'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-semibold ${
                      selectedJob?.id === job.id ? 'text-[#E0BE70]' : 'text-[#8B6A24]'
                    }`}
                  >
                    {job.department} · {job.employmentType}
                  </span>
                  <span className="inline-flex items-center gap-1 opacity-85">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>
                      {job.locationNote && !job.locationNote.includes('[Editable')
                        ? job.locationNote
                        : 'Satara, Maharashtra'}
                    </span>
                  </span>
                </div>
                <h3 className="font-editorial text-2xl font-bold mt-2">{job.title}</h3>
                <p
                  className={`text-sm mt-2 leading-relaxed ${
                    selectedJob?.id === job.id ? 'text-[#D4E6DD]' : 'text-[#4A6357]'
                  }`}
                >
                  {job.summary}
                </p>
                <ul
                  className={`mt-4 space-y-1 text-xs ${
                    selectedJob?.id === job.id ? 'text-[#CBE0D5]' : 'text-[#395547]'
                  }`}
                >
                  {job.requirements.map((req) => (
                    <li key={req}>· {req}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setSelectedJobId(job.id)}
                  className={`mt-5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedJob?.id === job.id
                      ? 'bg-[#C59B43] text-[#062C1E]'
                      : 'bg-[#0B462E] text-white hover:bg-[#073221]'
                  }`}
                >
                  {selectedJob?.id === job.id ? 'Selected for Application' : 'Apply for This Role'}
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-white border border-[#0B462E]/15 p-6 sm:p-8 shadow-sm">
            <h2 className="font-editorial text-3xl font-bold text-[#073B26]">
              Candidate Application
            </h2>
            <p className="text-sm text-[#4A6357] mt-1">
              Applying for:{' '}
              <strong className="text-[#073B26]">
                {selectedJob ? selectedJob.title : 'General Talent Pool'}
              </strong>
            </p>

            <form onSubmit={handleApply} className="mt-6 space-y-4">
              <div>
                <label htmlFor="career-name" className="block text-xs font-semibold text-[#1E3B2E] mb-1">
                  Full Name *
                </label>
                <input
                  id="career-name"
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="career-email" className="block text-xs font-semibold text-[#1E3B2E] mb-1">
                    Email *
                  </label>
                  <input
                    id="career-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
                  />
                </div>
                <div>
                  <label htmlFor="career-phone" className="block text-xs font-semibold text-[#1E3B2E] mb-1">
                    Phone Number
                  </label>
                  <input
                    id="career-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="career-exp" className="block text-xs font-semibold text-[#1E3B2E] mb-1">
                  Education & Experience Summary
                </label>
                <input
                  id="career-exp"
                  type="text"
                  value={experienceSummary}
                  onChange={(e) => setExperienceSummary(e.target.value)}
                  placeholder="e.g., B.Sc. Agriculture · 3 years packhouse QA"
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
                />
              </div>

              <div>
                <label htmlFor="career-cover" className="block text-xs font-semibold text-[#1E3B2E] mb-1">
                  Cover Note & Portfolio / LinkedIn Link *
                </label>
                <textarea
                  id="career-cover"
                  rows={4}
                  required
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B462E] hover:bg-[#073221] text-white text-sm font-semibold px-6 py-3 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#E0BE70]" />
                <span>{status === 'submitting' ? 'Submitting...' : 'Submit Application'}</span>
              </button>

              {feedback && (
                <p
                  role="status"
                  className={`text-xs flex items-center gap-1.5 ${
                    status === 'success' ? 'text-[#0B5D3B] font-medium' : 'text-red-700 font-medium'
                  }`}
                >
                  {status === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{feedback}</span>
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
