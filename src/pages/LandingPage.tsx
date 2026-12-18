import { Link } from 'react-router-dom';
import { ROUTES } from '../context/AppContext';

const NAV_LINKS = ['Nav 1', 'Nav 2', 'Nav 3', 'Nav 4'] as const;

export function LandingPage() {
  const handleLearnMore = () => {
    document.getElementById('hero-preview')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-[#FFFFFF] font-inter">
      <header className="w-full bg-[#F5F5F5] px-6 py-4">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div
            className="h-[24px] w-[110px] shrink-0 bg-[#BFBFBF]"
            aria-label="Creators.app logo placeholder"
          />

          <nav
            aria-label="Primary"
            className="order-3 flex w-full items-center justify-center gap-6 bg-[#FFFFFF] px-4 py-1 sm:gap-8 md:order-2 md:w-auto md:px-0 md:py-0"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item}
                href="#hero-preview"
                className="text-[14px] leading-normal font-normal text-[#737373] transition-colors hover:text-[#1E1E1E]"
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="order-2 flex items-center justify-end gap-4 md:order-3 md:w-auto md:justify-end md:gap-5 lg:w-[466.67px] lg:justify-between lg:gap-0">
            <Link
              to={ROUTES.auth}
              className="text-right text-[14px] leading-normal font-normal text-[#000100] transition-opacity hover:opacity-70 lg:w-[298px]"
            >
              Sign In
            </Link>
            <Link
              to={ROUTES.auth}
              className="inline-flex shrink-0 items-center justify-center rounded-[4px] bg-[#1E1E1E] px-4 py-2 text-[14px] leading-normal font-normal text-[#FFFFFF] transition-colors hover:bg-[#333333]"
            >
              Join as a Creator
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center bg-[#FAFAFA] px-6 py-16 md:py-24">
        <div className="flex w-full max-w-[1000px] flex-col items-center gap-[20px]">
          <p className="text-[12px] leading-normal font-normal tracking-[0.1em] text-[#8C8C8C]">
            PLACEHOLDER EYEBROW TEXT
          </p>

          <h1 className="w-full max-w-[760px] text-center font-inter text-[36px] leading-[1.2] font-bold text-[#333333] md:text-[48px]">
            Lo-Fi Dummy Headline Goes Here
          </h1>

          <p className="w-full max-w-[560px] text-center text-[18px] leading-normal font-normal text-[#737373]">
            Placeholder supporting copy for the dummy landing page. This text stands in for real
            messaging until content is finalized.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-[12px] bg-[#FFFFFF]">
            <Link
              to={ROUTES.auth}
              className="inline-flex items-center justify-center rounded-[4px] bg-[#4D4D4D] px-6 py-3 text-[14px] leading-normal font-normal text-[#FFFFFF] transition-colors hover:bg-[#333333]"
            >
              Get Started
            </Link>
            <button
              type="button"
              onClick={handleLearnMore}
              className="inline-flex cursor-pointer items-center justify-center rounded-[4px] border border-[#B3B3B3] bg-[#FFFFFF] px-6 py-3 text-[14px] leading-normal font-normal text-[#4D4D4D] transition-colors hover:bg-[#F5F5F5]"
            >
              Learn More
            </button>
          </div>

          <div
            id="hero-preview"
            className="flex h-[280px] w-full max-w-[1000px] items-center justify-center bg-[#D9D9D9] md:h-[460px]"
          >
            <span className="text-[14px] leading-normal font-normal text-[#8C8C8C]">
              IMAGE PLACEHOLDER
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
