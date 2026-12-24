'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Lock, ArrowRight, ArrowUpRight, CheckCircle2, ShieldAlert, Mail, Check, Loader2 } from 'lucide-react';
import type { ArticleData } from '../lib/markdown';
import type { CountdownPreviewArticle } from '../lib/countdown-preview';
import Avatar from './Avatar';
import AuthorLink from './AuthorLink';

interface DynamicReleaseCountdownProps {
  article: CountdownPreviewArticle | Pick<ArticleData, 'slug' | 'title' | 'publishAt' | 'format' | 'abstract' | 'readingTime' | 'keyTakeaways' | 'tags' | 'authorDetails' | 'author'>;
  targetDate?: string; // ISO string e.g. "2026-09-26T18:00:00+05:30"
  demoDurationSeconds?: number;
}

export default function DynamicReleaseCountdown({
  article,
  targetDate,
  demoDurationSeconds = 0,
}: DynamicReleaseCountdownProps) {
  const router = useRouter();
  const effectiveTargetDate = targetDate || article.publishAt || '2026-09-26T18:00:00+05:30';
  const targetTime = new Date(effectiveTargetDate).getTime();
  const [mounted, setMounted] = useState(false);
  const [revealedArticle, setRevealedArticle] = useState<CountdownPreviewArticle | null>(null);
  
  // Calculate initial time left synchronously so SSR renders the countdown mode directly
  const [isLive, setIsLive] = useState(() => {
    return Date.now() >= targetTime;
  });
  const [timeLeft, setTimeLeft] = useState(() => {
    const distance = Math.max(0, targetTime - Date.now());
    return {
      days: Math.floor(distance / (1000 * 60 * 60 * 24)),
      hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((distance % (1000 * 60)) / 1000),
      totalSeconds: Math.floor(distance / 1000),
    };
  });
  const activeArticle: CountdownPreviewArticle = revealedArticle ?? (article as CountdownPreviewArticle);
  const isSealed = Boolean(activeArticle.sealed && !revealedArticle);
  const typeFolder =
    activeArticle.type === 'judgment'
      ? 'judgments'
      : activeArticle.type === 'policy'
        ? 'policies'
        : activeArticle.type === 'opinion'
          ? 'opinions'
          : 'research';
  const href = activeArticle.slug ? `/publications/${typeFolder}/${activeArticle.slug}` : '/publications';

  // Early access newsletter registration states
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [registerStatus, setRegisterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleRegisterNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes('@')) {
      setRegisterStatus('error');
      setStatusMessage('Please enter a valid email address.');
      return;
    }

    setRegisterStatus('loading');
    setStatusMessage('');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRegisterStatus('success');
        setStatusMessage('Registered! You are now subscribed to the NLO newsletter dispatch.');
        setEmailInput('');
      } else {
        setRegisterStatus('error');
        setStatusMessage(data.message || 'Unable to register at this moment. Please try again.');
      }
    } catch {
      setRegisterStatus('error');
      setStatusMessage('Network error. Please try again.');
    }
  };

  // Check if article is a monthly review
  const isMonthlyReview = article.format === 'monthly-report' || /Monthly Legal Review/i.test(article.title);
  const issueMatch = article.title.match(/Issue\s*(\d+)/i);
  const issueNumber = issueMatch ? issueMatch[1] : '';
  const volMatch = article.title.match(/Vol\.?\s*(\d+)/i);
  const volNumber = volMatch ? volMatch[1] : '';

  // Format month and year from publishAt or date
  const targetObj = new Date(effectiveTargetDate);
  const formattedTargetDate = !isNaN(targetObj.getTime())
    ? targetObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '30 September 2026';
  const formattedTargetTime = !isNaN(targetObj.getTime())
    ? targetObj.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata', hour12: true }) + ' IST'
    : '6:30 PM IST';
  const formattedMonthYear = !isNaN(targetObj.getTime())
    ? targetObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'September 2026';

  useEffect(() => {
    if (!isLive || !isSealed) return;
    let cancelled = false;
    let retries = 0;

    const unlockFromServer = async () => {
      try {
        const res = await fetch('/api/articles/scheduled', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const released = Array.isArray(data.released) ? data.released : [];
        const match = released.find(
          (item: CountdownPreviewArticle) =>
            item.publishAt &&
            Math.abs(new Date(item.publishAt).getTime() - targetTime) < 60_000,
        );
        if (match && !cancelled) {
          setRevealedArticle({ ...match, sealed: false });
          router.refresh();
          return;
        }
      } catch {
        // Retry briefly if client clock slightly leads server clock
      }
      if (!cancelled && retries < 15) {
        retries += 1;
        setTimeout(unlockFromServer, 2000);
      }
    };

    void unlockFromServer();
    return () => {
      cancelled = true;
    };
  }, [isLive, isSealed, targetTime, router]);

  useEffect(() => {
    setMounted(true);
    let target: number;

    if (demoDurationSeconds > 0) {
      target = Date.now() + demoDurationSeconds * 1000;
    } else {
      target = new Date(effectiveTargetDate).getTime();
    }

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = target - now;

      if (distance <= 0) {
        setIsLive(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 });
      } else {
        setIsLive(false);
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeLeft({
          days,
          hours,
          minutes,
          seconds,
          totalSeconds: Math.max(0, Math.floor(distance / 1000)),
        });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 250);

    return () => clearInterval(interval);
  }, [effectiveTargetDate, demoDurationSeconds]);

  return (
    <section id="embargo-countdown" className="space-y-6 scroll-mt-24">
      {/* Header bar with Live/Upcoming indicator */}
      <div className="flex items-end justify-between gap-4 border-b border-outline-variant/50 pb-3 dark:border-primary/20">
        <div className="space-y-1">
          <p className="font-technical-ui text-xs font-bold uppercase tracking-[0.28em] text-oxblood dark:text-primary">
            {isLive
              ? `Live Dispatch · ${formattedMonthYear}`
              : `Upcoming Release · ${formattedTargetDate}, ${formattedTargetTime}`}
          </p>
          <h2 className="font-serif text-2xl font-bold text-on-background dark:text-on-background sm:text-3xl lg:text-4xl">
            {isMonthlyReview ? 'Monthly Legal Review' : isSealed ? 'Forthcoming Feature Dispatch' : 'Forthcoming Research Dispatch'}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/publications?type=research"
            className="inline-flex items-center gap-2 font-technical-ui text-xs font-bold uppercase tracking-[0.18em] text-oxblood transition hover:text-on-background dark:text-primary dark:hover:text-on-background"
          >
            All Research
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Main Interactive Card */}
      <div className="relative overflow-hidden rounded-xl border border-oxblood/30 bg-surface-container-lowest p-6 shadow-sm dark:border-primary/25 dark:bg-surface-container sm:p-10">
        <AnimatePresence mode="wait">
          {!isLive ? (
            /* ─────────────────────────────────────────────────────────────
               SEALED EMBARGOED COUNTDOWN MODE
               ───────────────────────────────────────────────────────────── */
            <motion.div
              key="countdown-mode"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: 40,
                clipPath: 'inset(100% 0 0 0)',
                transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
              }}
              className="flex flex-col items-center justify-center text-center space-y-8 py-4 sm:py-8"
            >
              {/* Embargo Badge */}
              <div className="inline-flex items-center gap-2 rounded-xs border border-oxblood/30 bg-oxblood/5 px-4 py-1.5 font-technical-ui text-xs font-bold uppercase tracking-[0.24em] text-oxblood dark:border-primary/30 dark:bg-primary/10 dark:text-primary">
                <Lock className="h-3.5 w-3.5" />
                <span>Editorial Embargo · Release {formattedTargetDate} at {formattedTargetTime}</span>
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-3 max-w-2xl">
                <h3 className="font-serif text-3xl font-bold leading-tight text-on-background sm:text-4xl lg:text-5xl">
                  {activeArticle.title}
                </h3>
                <p className="font-body-md text-sm leading-relaxed text-on-surface-variant dark:text-on-background/75 sm:text-base">
                  {activeArticle.abstract ||
                    'Primary-source analysis, constitutional dispatches, and comparative jurisprudence under active editorial embargo. Contents will unlock automatically at the scheduled launch time.'}
                </p>
              </div>

              {/* Real-Time Countdown Numbers */}
              <div className="w-full max-w-xl rounded-xl border border-oxblood/20 bg-surface-container/60 p-6 sm:p-8 dark:border-primary/20 dark:bg-surface-container-low/80 shadow-xs">
                <p className="font-technical-ui text-[11px] font-bold uppercase tracking-[0.28em] text-oxblood dark:text-primary mb-6">
                  Unlocking In
                </p>

                <div className="grid grid-cols-4 gap-3 sm:gap-6 text-center">
                  {/* Days */}
                  <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-lg bg-surface-container-lowest border border-outline-variant/30 dark:bg-surface-container dark:border-primary/20">
                    <span className="font-technical-ui text-3xl sm:text-5xl font-extrabold text-oxblood dark:text-primary">
                      {timeLeft.days.toString().padStart(2, '0')}
                    </span>
                    <span className="font-technical-ui text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-on-surface-variant mt-2">
                      Days
                    </span>
                  </div>

                  {/* Hours */}
                  <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-lg bg-surface-container-lowest border border-outline-variant/30 dark:bg-surface-container dark:border-primary/20">
                    <span className="font-technical-ui text-3xl sm:text-5xl font-extrabold text-oxblood dark:text-primary">
                      {timeLeft.hours.toString().padStart(2, '0')}
                    </span>
                    <span className="font-technical-ui text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-on-surface-variant mt-2">
                      Hours
                    </span>
                  </div>

                  {/* Minutes */}
                  <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-lg bg-surface-container-lowest border border-outline-variant/30 dark:bg-surface-container dark:border-primary/20">
                    <span className="font-technical-ui text-3xl sm:text-5xl font-extrabold text-oxblood dark:text-primary">
                      {timeLeft.minutes.toString().padStart(2, '0')}
                    </span>
                    <span className="font-technical-ui text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-on-surface-variant mt-2">
                      Mins
                    </span>
                  </div>

                  {/* Seconds */}
                  <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-lg bg-surface-container-lowest border border-outline-variant/30 dark:bg-surface-container dark:border-primary/20">
                    <span className="font-technical-ui text-3xl sm:text-5xl font-extrabold text-oxblood dark:text-primary">
                      {timeLeft.seconds.toString().padStart(2, '0')}
                    </span>
                    <span className="font-technical-ui text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-on-surface-variant mt-2">
                      Secs
                    </span>
                  </div>
                </div>

                {/* ─────────────────────────────────────────────────────────────
                    REGISTER FOR EARLY ACCESS SPOT
                    Allows readers to click and submit email for newsletter updates
                    ───────────────────────────────────────────────────────────── */}
                <div className="mt-6 pt-5 border-t border-outline-variant/30 dark:border-primary/15">
                  {!showRegisterForm ? (
                    <button
                      type="button"
                      onClick={() => setShowRegisterForm(true)}
                      className="inline-flex items-center gap-2 rounded-md border border-oxblood/40 bg-oxblood/10 px-4 py-2 font-technical-ui text-xs font-bold uppercase tracking-[0.16em] text-oxblood transition hover:bg-oxblood hover:text-white dark:border-primary/40 dark:bg-primary/15 dark:text-primary dark:hover:bg-primary dark:hover:text-background cursor-pointer"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Register for Early Access
                    </button>
                  ) : (
                    <form onSubmit={handleRegisterNewsletter} className="w-full max-w-md mx-auto space-y-3">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <div className="relative flex-1">
                          <input
                            type="email"
                            value={emailInput}
                            onChange={(e) => setEmailInput(e.target.value)}
                            placeholder="Enter email for newsletter..."
                            disabled={registerStatus === 'loading' || registerStatus === 'success'}
                            className="w-full rounded-md border border-outline-variant/60 bg-surface-container-lowest px-3.5 py-2 font-technical-ui text-xs text-on-background placeholder:text-on-surface-variant/60 focus:border-oxblood focus:outline-hidden dark:border-primary/30 dark:bg-surface-container dark:text-on-background dark:focus:border-primary"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={registerStatus === 'loading' || registerStatus === 'success'}
                          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-oxblood px-4 py-2 font-technical-ui text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-on-background disabled:opacity-50 dark:bg-primary dark:text-background dark:hover:bg-tertiary-fixed cursor-pointer"
                        >
                          {registerStatus === 'loading' ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : registerStatus === 'success' ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            'Subscribe'
                          )}
                        </button>
                      </div>

                      {statusMessage && (
                        <p
                          className={`font-technical-ui text-[11px] leading-tight ${
                            registerStatus === 'success'
                              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {statusMessage}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              </div>

              {/* Status footer */}
              <div className="flex items-center gap-2 font-technical-ui text-[11px] font-semibold tracking-wider text-on-surface-variant dark:text-on-background/60">
                <ShieldAlert className="h-4 w-4 text-oxblood dark:text-primary" />
                <span>Live synchronizer active · Auto-unveils {formattedTargetDate} at {formattedTargetTime}</span>
              </div>
            </motion.div>
          ) : (
            /* ─────────────────────────────────────────────────────────────
               LIVE UNLOCKED MODE (Dynamically wipes down and reveals without reload)
               ───────────────────────────────────────────────────────────── */
            <motion.div
              key="live-mode"
              initial={{ opacity: 0, y: -30, clipPath: 'inset(0 0 100% 0)' }}
              animate={{
                opacity: 1,
                y: 0,
                clipPath: 'inset(0 0 0% 0)',
                transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
              }}
              className="space-y-6"
            >
              <div className="grid gap-8 lg:grid-cols-12 items-start">
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-xs bg-emerald-700 px-2.5 py-0.5 font-technical-ui text-[10px] font-bold uppercase tracking-[0.18em] text-white dark:bg-emerald-600">
                      <CheckCircle2 className="h-3 w-3" />
                      Live Release
                    </span>
                    {isMonthlyReview && (
                      <span className="rounded-xs bg-oxblood/10 px-2.5 py-0.5 font-technical-ui text-[10px] font-bold uppercase tracking-[0.18em] text-oxblood dark:bg-primary/15 dark:text-primary">
                        Vol. {volNumber} · Issue {issueNumber}
                      </span>
                    )}
                    <span className="font-technical-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-on-surface-variant dark:text-on-background/50">
                      {formattedMonthYear}
                    </span>
                    <span className="flex items-center gap-1 font-technical-ui text-[11px] text-on-surface-variant dark:text-on-background/50 ml-auto sm:ml-0">
                      <Clock className="h-3.5 w-3.5 text-oxblood dark:text-primary" />
                      {activeArticle.readingTime || 'Feature'}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl font-bold leading-snug text-on-background transition-colors hover:text-oxblood dark:text-on-background dark:hover:text-primary sm:text-3xl lg:text-4xl">
                    <Link href={href}>
                      {isSealed ? 'Unveiling Dispatch...' : activeArticle.title}
                    </Link>
                  </h3>

                  <p className="font-body-md text-sm leading-relaxed text-on-surface-variant dark:text-on-background/75 sm:text-base">
                    {activeArticle.abstract}
                  </p>

                  {/* Highlights */}
                  {isMonthlyReview ? (
                    <div className="grid gap-2.5 sm:grid-cols-2 pt-2 text-xs font-serif text-on-surface-variant dark:text-on-background/70 border-t border-outline-variant/30 pt-3 dark:border-primary/15">
                      {activeArticle.keyTakeaways && activeArticle.keyTakeaways.length > 0 ? (
                        activeArticle.keyTakeaways.slice(0, 4).map((takeaway, idx) => {
                          const colonIdx = takeaway.indexOf(':');
                          const hasColon = colonIdx !== -1;
                          const label = hasColon ? takeaway.slice(0, colonIdx) : '';
                          const text = hasColon ? takeaway.slice(colonIdx + 1).trim() : takeaway;
                          const num = String(idx + 1).padStart(2, '0');
                          return (
                            <div key={idx} className="flex items-start gap-2">
                              <span className="text-oxblood dark:text-primary font-bold">{num}</span>
                              <span>
                                {label && <strong>{label}: </strong>}
                                {text}
                              </span>
                            </div>
                          );
                        })
                      ) : (
                        <>
                          <div className="flex items-start gap-2">
                            <span className="text-oxblood dark:text-primary font-bold">01</span>
                            <span><strong>Judgment of the Month:</strong> Balaji Formalin (2026 INSC 1009)</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-oxblood dark:text-primary font-bold">02</span>
                            <span><strong>Constitutional Watch:</strong> POCSO Presumption &amp; Cess Reference</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-oxblood dark:text-primary font-bold">03</span>
                            <span><strong>Legislative Tracker:</strong> Supreme Court Strength at 38</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-oxblood dark:text-primary font-bold">05</span>
                            <span><strong>Editor&apos;s Note:</strong> Proportionality&apos;s Quiet Takeover</span>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-outline-variant/30 dark:border-primary/15">
                      {activeArticle.tags?.slice(0, 5).map((t) => (
                        <span key={t} className="rounded-xs border border-outline-variant/40 bg-surface-container-low px-2 py-0.5 font-technical-ui text-[10px] uppercase tracking-wider text-on-surface-variant dark:border-primary/20 dark:bg-surface-container-low dark:text-on-background/70">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-between h-full space-y-6 lg:border-l lg:border-outline-variant/30 lg:pl-8 dark:lg:border-primary/15">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={activeArticle.authorDetails?.avatar}
                      alt={activeArticle.authorDetails?.name || 'Bhoomija Khanna'}
                      authorSlug={activeArticle.author}
                      className="h-11 w-11 rounded-full border border-outline-variant object-cover grayscale dark:border-primary/25"
                    />
                    <div>
                      <AuthorLink
                        slug={activeArticle.author}
                        className="font-technical-ui text-xs font-bold uppercase tracking-[0.14em] text-on-background hover:text-oxblood dark:text-on-background dark:hover:text-primary transition-colors block"
                      >
                        {activeArticle.authorDetails?.name || 'Bhoomija Khanna'}
                      </AuthorLink>
                      <p className="font-technical-ui text-[10px] uppercase tracking-[0.18em] text-on-surface-variant dark:text-on-background/50">
                        Research Director
                      </p>
                    </div>
                  </div>

                  <div className="w-full space-y-3">
                    <Link
                      href={href}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-oxblood bg-oxblood px-6 py-3.5 font-technical-ui text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:bg-on-background dark:border-primary dark:bg-primary dark:text-background dark:hover:bg-tertiary-fixed shadow-xs"
                    >
                      {isMonthlyReview ? `Read Full Issue ${issueNumber}` : 'Read Feature'}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
