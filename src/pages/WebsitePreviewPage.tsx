import { useState } from 'react';
import { CreditCard, Image, LinkSimple } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';
import { WebsiteBrowserPreview } from '../components/onboarding/WebsiteBrowserPreview';
import {
  WEBSITE_COLOR_THEMES,
  WEBSITE_FONT_FAMILIES,
} from '../components/onboarding/websiteTheme';
import {
  ROUTES,
  useApp,
  type WebsiteColorTheme,
  type WebsiteFontTheme,
} from '../context/AppContext';

const COLOR_SWATCH_ORDER: WebsiteColorTheme[] = ['purple', 'charcoal', 'orange', 'red'];
const FONT_OPTION_ORDER: WebsiteFontTheme[] = ['Geist', 'Figtree', 'DM Sans', 'Urbanist'];

const FEATURE_ITEMS = [
  {
    id: 'exclusive-content',
    label: 'Post exclusive content for your subscribers',
    Icon: Image,
  },
  {
    id: 'sell-memberships',
    label: 'Sell memberships & one-off unlocks',
    Icon: CreditCard,
  },
  {
    id: 'bio-link',
    label: 'Replace every other bio link with this one',
    Icon: LinkSimple,
  },
] as const;

export function WebsitePreviewPage() {
  const navigate = useNavigate();
  const { auth, setWebsiteCustomization, completeWebsiteOnboarding } = useApp();

  const [selectedColor, setSelectedColor] = useState<WebsiteColorTheme>(
    auth.creator.websiteColor
  );
  const [selectedFont, setSelectedFont] = useState<WebsiteFontTheme>(
    auth.creator.websiteFont
  );

  const fullName = `${auth.creator.firstName} ${auth.creator.lastName}`.trim();
  const displayName = fullName || 'Maya Chen';
  const displayUsername = auth.creator.username.trim() || 'aanya';

  const handleSelectColor = (color: WebsiteColorTheme) => {
    setSelectedColor(color);
    setWebsiteCustomization({ color });
  };

  const handleSelectFont = (font: WebsiteFontTheme) => {
    setSelectedFont(font);
    setWebsiteCustomization({ font });
  };

  const handleFinish = () => {
    const result = completeWebsiteOnboarding({
      color: selectedColor,
      font: selectedFont,
    });
    navigate(result.redirectTo || ROUTES.bookings);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white text-[#353241]">
      <div className="mx-auto max-w-[1120px] px-8 py-5 lg:px-14 lg:py-7">
        {/* Centered Header */}
        <header className="mb-5 text-center">
          <h1 className="font-inter text-[24px] font-bold leading-[1.2] tracking-[-0.02em] text-[#353241] lg:text-[26px]">
            Here&apos;s your website
          </h1>
          <p className="mt-1 font-inter text-[13px] font-normal leading-[1.45] text-[#5F5F69] lg:text-[14px]">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        {/* Balanced Two-Column Layout */}
        <main className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.75fr_1fr]">
          {/* Left: Browser Preview Mockup + Action Buttons */}
          <div className="flex min-w-0 flex-col">
            <WebsiteBrowserPreview
              displayName={displayName}
              username={displayUsername}
              avatarUrl={auth.creator.avatarUrl}
              colorTheme={selectedColor}
              fontTheme={selectedFont}
            />

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleFinish}
                className="h-[46px] cursor-pointer rounded-[8px] bg-[#592EFF] px-6 font-inter text-[14px] font-medium leading-none text-white transition-colors hover:bg-[#4920EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#592EFF] lg:h-[48px]"
              >
                Complete Building the Website
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="h-[46px] cursor-pointer rounded-[8px] border border-[#E2E0E6] bg-[#FAFAF8] px-6 font-inter text-[14px] font-normal leading-none text-[#353241] transition-colors hover:bg-[#F1F0EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18171D] lg:h-[48px]"
              >
                Skip to Dashboard
              </button>
            </div>
          </div>

          {/* Right: Customization Panel + Lower Perks Card */}
          <div className="flex min-w-0 flex-col gap-3">
            <section className="flex flex-col gap-4 rounded-[14px] border border-[#E2E0E6] bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
              <div>
                <h2 className="font-inter text-[17px] font-bold leading-[1.25] text-[#353241]">
                  Make it yours
                </h2>
                <p className="mt-0.5 font-inter text-[12px] font-normal leading-[1.4] text-[#5F5F69]">
                  Pick a look for your site. You can change this anytime.
                </p>
              </div>

              {/* Color Swatches */}
              <div>
                <p className="font-inter text-[12px] font-semibold leading-[1.3] text-[#353241]">
                  Color
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {COLOR_SWATCH_ORDER.map((colorKey) => {
                    const theme = WEBSITE_COLOR_THEMES[colorKey];
                    const isSelected = selectedColor === colorKey;
                    return (
                      <button
                        key={colorKey}
                        type="button"
                        onClick={() => handleSelectColor(colorKey)}
                        aria-pressed={isSelected}
                        className="flex cursor-pointer flex-col items-center gap-1 focus:outline-none"
                      >
                        <span
                          className={`flex h-[38px] w-[38px] items-center justify-center rounded-full border-2 transition-colors ${
                            isSelected
                              ? 'border-[#17171C]'
                              : 'border-transparent hover:border-[#E2E0E6]'
                          }`}
                        >
                          <span
                            className="h-[28px] w-[28px] rounded-full"
                            style={{ backgroundColor: theme.hex }}
                          />
                        </span>
                        <span
                          className={`font-inter text-[10.5px] leading-[1.2] ${
                            isSelected ? 'font-medium text-[#353241]' : 'font-normal text-[#6C6C77]'
                          }`}
                        >
                          {theme.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Selector */}
              <div>
                <p className="font-inter text-[12px] font-semibold leading-[1.3] text-[#353241]">
                  Font
                </p>
                <div className="mt-2 flex flex-col gap-[7px]">
                  {FONT_OPTION_ORDER.map((fontKey) => {
                    const isSelected = selectedFont === fontKey;
                    return (
                      <button
                        key={fontKey}
                        type="button"
                        onClick={() => handleSelectFont(fontKey)}
                        aria-pressed={isSelected}
                        className={`flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] bg-[#F1F0EC] px-3 py-2 text-left transition-colors ${
                          isSelected
                            ? 'border-[1.5px] border-[#17171C]'
                            : 'border border-[#E2E0E6] hover:border-[#C9C6D0]'
                        }`}
                      >
                        <span
                          className="w-[24px] shrink-0 text-[15px] font-semibold leading-none text-[#353241]"
                          style={{ fontFamily: WEBSITE_FONT_FAMILIES[fontKey] }}
                        >
                          Aa
                        </span>
                        <span className="font-inter text-[12.5px] font-medium leading-[1.3] text-[#353241]">
                          {fontKey}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Lower Perks List Card */}
            <section className="flex flex-col gap-3 rounded-[14px] border border-[#E2E0E6] bg-white px-5 py-4 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
              {FEATURE_ITEMS.map(({ id, label, Icon }) => (
                <div key={id} className="flex items-center gap-3">
                  <Icon
                    size={16}
                    weight="regular"
                    className="shrink-0 text-[#353241]"
                    aria-hidden="true"
                  />
                  <span className="font-inter text-[13px] font-normal leading-[1.35] text-[#5F5F69]">
                    {label}
                  </span>
                </div>
              ))}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
