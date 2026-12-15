import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useCms } from '../../lib/cmsStore';
import { EMAIL_PATTERN, type Enquiry } from '../../lib/types';

interface EnquiryFormBlockProps {
  defaultType?: Enquiry['enquiryType'];
  defaultProductInterest?: string;
  heading?: string;
  subheading?: string;
  allowTypeSwitch?: boolean;
}

export const EnquiryFormBlock: React.FC<EnquiryFormBlockProps> = ({
  defaultType = 'general',
  defaultProductInterest = '',
  heading = 'Submit an Enquiry',
  subheading = 'All enquiries are validated and stored directly in our trade & operations inbox.',
  allowTypeSwitch = true,
}) => {
  const { submitEnquiry } = useCms();
  const [enquiryType, setEnquiryType] = useState<Enquiry['enquiryType']>(defaultType);
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [productInterest, setProductInterest] = useState(defaultProductInterest);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setStatus('error');
      setFeedback('Please enter your full name.');
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus('error');
      setFeedback('Please enter a valid business email address.');
      return;
    }
    if (message.trim().length < 8) {
      setStatus('error');
      setFeedback('Please include brief details of your requirement (at least 8 characters).');
      return;
    }

    setStatus('submitting');
    setFeedback('');
    try {
      const res = await submitEnquiry({
        enquiryType,
        fullName,
        organization,
        email,
        phone,
        country,
        productInterest,
        message,
      });
      setStatus('success');
      setFeedback(`Enquiry recorded successfully (Reference: ${res.id}). Our desk will respond via email.`);
      setFullName('');
      setOrganization('');
      setEmail('');
      setPhone('');
      setCountry('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setFeedback(
        err instanceof Error
          ? err.message
          : 'Unable to save enquiry. Please verify connection and try again.'
      );
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#0B462E]/15 p-6 sm:p-8 shadow-sm">
      <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#073B26]">{heading}</h3>
      <p className="text-sm text-[#4A6357] mt-1.5">{subheading}</p>

      {allowTypeSwitch && (
        <div className="flex flex-wrap gap-1.5 mt-5 bg-[#F2F6F3] p-1 rounded-lg">
          {(
            [
              { id: 'general', label: 'General' },
              { id: 'export', label: 'Export / Trade' },
              { id: 'supplier', label: 'Supplier' },
              { id: 'farmer', label: 'Farmer Partner' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setEnquiryType(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                enquiryType === tab.id
                  ? 'bg-[#0B462E] text-white'
                  : 'text-[#2B4A3C] hover:text-[#073B26]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`enq-name-${defaultType}`} className="block text-xs font-semibold text-[#1E3B2E] mb-1">
            Full Name *
          </label>
          <input
            id={`enq-name-${defaultType}`}
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
            placeholder="Your full name"
          />
        </div>

        <div>
          <label htmlFor={`enq-org-${defaultType}`} className="block text-xs font-semibold text-[#1E3B2E] mb-1">
            Company / Farm Collective
          </label>
          <input
            id={`enq-org-${defaultType}`}
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
            placeholder="Organization name"
          />
        </div>

        <div>
          <label htmlFor={`enq-email-${defaultType}`} className="block text-xs font-semibold text-[#1E3B2E] mb-1">
            Email Address *
          </label>
          <input
            id={`enq-email-${defaultType}`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
            placeholder="buyer@company.com"
          />
        </div>

        <div>
          <label htmlFor={`enq-phone-${defaultType}`} className="block text-xs font-semibold text-[#1E3B2E] mb-1">
            Phone / WhatsApp
          </label>
          <input
            id={`enq-phone-${defaultType}`}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
            placeholder="+00 000 000 0000"
          />
        </div>

        <div>
          <label htmlFor={`enq-country-${defaultType}`} className="block text-xs font-semibold text-[#1E3B2E] mb-1">
            Country / Region
          </label>
          <input
            id={`enq-country-${defaultType}`}
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
            placeholder="Destination or sourcing region"
          />
        </div>

        <div>
          <label htmlFor={`enq-prod-${defaultType}`} className="block text-xs font-semibold text-[#1E3B2E] mb-1">
            Product / Business Vertical
          </label>
          <input
            id={`enq-prod-${defaultType}`}
            type="text"
            value={productInterest}
            onChange={(e) => setProductInterest(e.target.value)}
            className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
            placeholder="e.g., Fresh Fruits, Grains, Cold Chain"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`enq-msg-${defaultType}`} className="block text-xs font-semibold text-[#1E3B2E] mb-1">
            Enquiry Details *
          </label>
          <textarea
            id={`enq-msg-${defaultType}`}
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-lg border border-[#0B462E]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
            placeholder="Share volume requirements, target delivery schedule, or partnership details..."
          />
        </div>

        <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B462E] hover:bg-[#073221] text-white text-sm font-semibold px-6 py-3 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4 text-[#E0BE70]" />
            <span>{status === 'submitting' ? 'Submitting...' : 'Send Enquiry'}</span>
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
        </div>
      </form>
    </div>
  );
};
