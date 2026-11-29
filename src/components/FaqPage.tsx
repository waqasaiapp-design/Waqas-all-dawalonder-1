import React, { useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';

export const FaqPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const faqs = [
    {
      category: 'platforms',
      q: 'Which platforms does Waqas All Video Downloader support?',
      a: 'Waqas All Video Downloader supports publicly accessible videos from TikTok (including vm.tiktok.com and vt.tiktok.com), YouTube (standard videos, Shorts, and youtu.be links), Instagram (Reels and Video posts), and Facebook (Watch videos, Reels, and fb.watch links).',
    },
    {
      category: 'permissions',
      q: 'Why do some private or restricted videos show an error?',
      a: 'We strictly respect creator privacy and platform permissions. Private Instagram accounts, friends-only Facebook posts, age-restricted/private YouTube videos, or TikTok clips where the creator disabled downloads cannot be retrieved.',
    },
    {
      category: 'legal',
      q: 'Is it safe and legal to save videos with this app?',
      a: 'Yes, for saving publicly available videos where you are authorized by the creator or for personal offline viewing and fair use. Unauthorized redistribution or commercial reuse of copyrighted content is prohibited.',
    },
    {
      category: 'technical',
      q: 'Which video formats and qualities are available?',
      a: 'Depending on the source video, you can download HD MP4 videos (up to 1080p on YouTube and HD/SD on Facebook, TikTok, and Instagram), MP3 audio soundtracks, and high-resolution JPG cover thumbnails.',
    },
    {
      category: 'devices',
      q: 'How do I save downloaded videos to my iPhone Camera Roll?',
      a: 'Paste your TikTok, YouTube, Instagram, or Facebook link in Safari, tap Analyze Video, then tap Download MP4. Once saved in Safari Downloads, open the file, tap Share, and select "Save Video" to store it in Photos.',
    },
    {
      category: 'devices',
      q: 'Where do downloads go on Android devices?',
      a: 'On Android Chrome or installed PWA mode, videos and MP3 files save directly to your device Downloads folder and show up in Google Files and your Gallery app.',
    },
    {
      category: 'technical',
      q: 'Do I need to log in with my Facebook, Instagram, Google, or TikTok account?',
      a: 'No! Waqas All Video Downloader never asks for your social media passwords or login cookies. Everything works securely without registration.',
    },
  ];

  const categories = [
    { id: 'all', label: 'All Questions' },
    { id: 'platforms', label: 'Supported Platforms' },
    { id: 'permissions', label: 'Permissions & Privacy' },
    { id: 'technical', label: 'Formats & Quality' },
    { id: 'devices', label: 'iPhone & Android' },
  ];

  const filteredFaqs =
    activeCategory === 'all' ? faqs : faqs.filter((f) => f.category === activeCategory);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10 animate-in fade-in">
      {/* Page Title */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Frequently Asked{' '}
          <span className="bg-gradient-to-r from-purple-500 to-blue-500 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
            Questions
          </span>
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
          Clear answers about downloading from TikTok, YouTube, Instagram, and Facebook, supported formats, and creator permissions.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setActiveCategory(cat.id);
              setOpenIndex(0);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeCategory === cat.id
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/80 dark:border-transparent dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700/80'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={faq.q}
              className="rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 overflow-hidden transition-all duration-200 shadow-sm dark:shadow-none"
            >
              <button
                onClick={() => toggleAccordion(index)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                aria-expanded={isOpen}
              >
                <span className="font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-slate-800/60 animate-in fade-in duration-200">
                  <p>{faq.a}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Trust Callout */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left shadow-sm dark:shadow-none">
        <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-600/20 dark:text-purple-400 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
            Have more questions?
          </h4>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Reach out through our Contact page or read our Privacy Policy for more details on data safety.
          </p>
        </div>
      </div>
    </div>
  );
};
