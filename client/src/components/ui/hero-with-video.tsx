import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../next/next-themes';
import {
  Play,
  Pause,
  Mail,
  ArrowRight,
  Menu,
  ChevronDown,
  Sun,
  Moon,
} from 'lucide-react';

interface NavbarHeroProps {
  brandName?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  backgroundImage?: string;
  videoUrl?: string;
  emailPlaceholder?: string;
  ctaLabel?: string;
  onEmailSubmit?: (email: string) => void;
  onLoginClick?: () => void;
  greetingEmail?: string;
}

const NavbarHero: React.FC<NavbarHeroProps> = ({
  brandName = 'nexus',
  heroTitle = 'Innovation Meets Simplicity',
  heroSubtitle = 'Join the community',
  heroDescription = 'Discover cutting-edge solutions designed for the modern digital landscape.',
  backgroundImage = 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=2072&q=80',
  videoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  emailPlaceholder = 'enter@email.com',
  ctaLabel = 'Enter the Scheduler',
  onEmailSubmit,
  onLoginClick,
  greetingEmail,
}) => {
  const [email, setEmail] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoPaused, setIsVideoPaused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleEmailSubmit = () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setEmailError('');

    if (onEmailSubmit) {
      onEmailSubmit(trimmedEmail);
      return;
    }

    console.log('Email submitted:', trimmedEmail);
  };

  const toggleDropdown = (dropdownName: string) => {
    setOpenDropdown(openDropdown === dropdownName ? null : dropdownName);
  };

  const handlePlayVideo = () => {
    if (videoRef.current && !videoFailed) {
      void videoRef.current.play();
      setIsVideoPlaying(true);
      setIsVideoPaused(false);
    }
  };

  const handlePauseVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsVideoPaused(true);
    }
  };

  const handleResumeVideo = () => {
    if (videoRef.current) {
      void videoRef.current.play();
      setIsVideoPaused(false);
    }
  };

  const handleVideoEnded = () => {
    setIsVideoPlaying(false);
    setIsVideoPaused(false);
  };

  const ThemeToggleButton = () => {
    if (!mounted) return <div className="w-10 h-10" />;

    return (
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="bg-muted hover:bg-border flex-shrink-0 rounded-full p-2.5 transition-colors"
        aria-label="Toggle theme"
      >
        {theme === 'light' ? (
          <Moon className="h-5 w-5 text-foreground" />
        ) : (
          <Sun className="h-5 w-5 text-foreground" />
        )}
      </button>
    );
  };

  return (
    <main className="absolute inset-0 overflow-y-auto bg-background">
      <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
        <div className="relative z-20 flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-6">
            <a
              href="#"
              className="cursor-pointer pb-1 text-2xl font-bold text-foreground flex-shrink-0"
            >
              {brandName}
            </a>
            <nav className="hidden font-medium text-muted-foreground lg:flex">
              <ul className="flex items-center space-x-2">
                <li>
                  <a
                    href="#"
                    className="rounded-lg px-3 py-2 text-sm transition-colors hover:text-foreground"
                  >
                    About
                  </a>
                </li>
                <li className="relative">
                  <button
                    onClick={() => toggleDropdown('desktop-resources')}
                    className="flex items-center rounded-lg px-3 py-2 text-sm transition-colors hover:text-foreground"
                  >
                    Resources
                    <ChevronDown
                      className={`ml-1 h-4 w-4 transition-transform ${openDropdown === 'desktop-resources' ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {openDropdown === 'desktop-resources' && (
                    <ul className="absolute left-0 top-full z-20 mt-2 w-48 rounded-xl border border-border bg-card p-2 shadow-lg">
                      <li>
                        <a
                          href="#"
                          className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          Submenu 1
                        </a>
                      </li>
                      <li>
                        <a
                          href="#"
                          className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          Submenu 2
                        </a>
                      </li>
                    </ul>
                  )}
                </li>
                <li>
                  <a
                    href="#"
                    className="rounded-lg px-3 py-2 text-sm transition-colors hover:text-foreground"
                  >
                    Blog
                  </a>
                </li>
                <li className="relative">
                  <button
                    onClick={() => toggleDropdown('desktop-pricing')}
                    className="flex items-center rounded-lg px-3 py-2 text-sm transition-colors hover:text-foreground"
                  >
                    Plans & Pricing
                    <ChevronDown
                      className={`ml-1 h-4 w-4 transition-transform ${openDropdown === 'desktop-pricing' ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {openDropdown === 'desktop-pricing' && (
                    <ul className="absolute left-0 top-full z-20 mt-2 w-48 rounded-xl border border-border bg-card p-2 shadow-lg">
                      <li>
                        <a
                          href="#"
                          className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          Plan A
                        </a>
                      </li>
                      <li>
                        <a
                          href="#"
                          className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          Plan B
                        </a>
                      </li>
                    </ul>
                  )}
                </li>
              </ul>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 lg:flex">
              {greetingEmail ? (
                <div className="rounded-xl bg-muted px-4 py-2 text-sm font-medium text-foreground">
                  Hello, {greetingEmail}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onLoginClick}
                  className="cursor-pointer rounded-xl px-4 py-2 text-sm font-medium capitalize text-foreground transition-colors hover:text-muted-foreground"
                >
                  Login
                </button>
              )}
              <button className="flex items-center gap-2 rounded-xl bg-foreground px-5 py-2.5 text-sm font-medium capitalize text-background transition-colors hover:bg-muted-foreground">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <ThemeToggleButton />
            <div className="relative lg:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="rounded-xl border-none bg-transparent p-2 transition-colors hover:bg-muted"
              >
                <Menu className="h-6 w-6" />
              </button>
              {isMobileMenuOpen && (
                <ul className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-border bg-card p-2 shadow-lg">
                  <li>
                    <a
                      href="#"
                      className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      About
                    </a>
                  </li>
                  <li>
                    <button
                      onClick={() => toggleDropdown('mobile-resources')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      Resources
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${openDropdown === 'mobile-resources' ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {openDropdown === 'mobile-resources' && (
                      <ul className="mt-1 ml-4 border-l border-border pl-3">
                        <li>
                          <a
                            href="#"
                            className="block rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            Submenu 1
                          </a>
                        </li>
                        <li>
                          <a
                            href="#"
                            className="block rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            Submenu 2
                          </a>
                        </li>
                      </ul>
                    )}
                  </li>
                  <li>
                    <a
                      href="#"
                      className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      Blog
                    </a>
                  </li>
                  <li>
                    <button
                      onClick={() => toggleDropdown('mobile-pricing')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      Plans & Pricing
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${openDropdown === 'mobile-pricing' ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {openDropdown === 'mobile-pricing' && (
                      <ul className="mt-1 ml-4 border-l border-border pl-3">
                        <li>
                          <a
                            href="#"
                            className="block rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            Plan A
                          </a>
                        </li>
                        <li>
                          <a
                            href="#"
                            className="block rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            Plan B
                          </a>
                        </li>
                      </ul>
                    )}
                  </li>
                  <li className="mt-2 space-y-2 border-t border-border pt-2">
                    {greetingEmail ? (
                      <div className="block w-full rounded-lg px-3 py-2 text-center text-sm text-foreground">
                        Hello, {greetingEmail}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={onLoginClick}
                        className="block w-full rounded-lg px-3 py-2 text-center text-sm text-foreground hover:bg-muted"
                      >
                        Login
                      </button>
                    )}
                    <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-foreground px-3 py-2.5 text-sm font-medium text-background hover:bg-muted-foreground">
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </li>
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="pb-10 pt-4 text-center sm:pb-12 sm:pt-6">
          <div className="mx-auto max-w-2xl">
            <p className="text-sm font-medium text-muted-foreground">
              {heroSubtitle}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl md:text-5xl">
              {heroTitle}
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              {heroDescription}
            </p>
            <div className="mt-8 flex flex-wrap items-start justify-center gap-3 sm:gap-4">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground sm:h-5 sm:w-5" />
                <input
                  type="email"
                  placeholder={emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full max-w-xs rounded-full border border-border bg-muted py-2 pl-10 pr-4 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:py-3 sm:pl-11 sm:text-base"
                />
              </div>
              <button
                onClick={handleEmailSubmit}
                className="flex items-center gap-2 rounded-full bg-foreground px-5 py-2 text-sm font-medium normal-case text-background transition-colors hover:bg-muted-foreground sm:px-6 sm:py-3 sm:text-base"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {emailError ? (
              <p className="mt-3 text-sm text-red-500">{emailError}</p>
            ) : null}
          </div>
        </div>

        <header className="relative w-full overflow-hidden rounded-[2rem] shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-transparent to-purple-500/10 z-10 pointer-events-none" />
          <div className="aspect-video w-full bg-muted" />
          <video
            src={videoUrl}
            className="absolute inset-0 h-full w-full object-cover"
            playsInline
            autoPlay
            loop
            muted
          />
        </header>
      </div>
    </main>
  );
};

export { NavbarHero };
