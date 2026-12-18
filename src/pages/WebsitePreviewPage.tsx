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
  const { auth, setWebsiteCustomization, completeWebsiteSetup } = useApp();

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
    const result = completeWebsiteSetup({
      color: selectedColor,
      font: selectedFont,
    });
    navigate(result.redirectTo || ROUTES.bookings);
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#353241]">
      <div className="mx-auto w-full max-w-[1383px] px-6 pt-[40px] pb-[56px]">
        {/* Centered Header */}
        <header className="text-center">
          <h1 className="font-inter text-[30px] font-bold leading-[1.2] tracking-[-0.02em] text-[#353241]">
            Here&apos;s your website
          </h1>
          <p className="mt-[8px] font-inter text-[15px] font-normal leading-[1.45] text-[#5F5F69]">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        {/* Two-column Main Layout */}
        <main className="mt-[32px] flex flex-col items-center justify-center gap-[23px] lg:flex-row lg:items-start">
          {/* Left: Browser Window Live Preview + Bottom Action Row */}
          <div className="flex w-full max-w-[800px] flex-col lg:w-[800px] lg:shrink-0">
            <WebsiteBrowserPreview
              displayName={displayName}
              username={displayUsername}
              avatarUrl={auth.creator.avatarUrl}
              colorTheme={selectedColor}
              fontTheme={selectedFont}
            />

            {/* Bottom Action Row (aligned under browser preview) */}
            <div className="mt-[42px] flex w-full max-w-[512px] flex-col gap-[17px] sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleFinish}
                className="h-[64px] w-full shrink-0 cursor-pointer rounded-[8px] bg-[#592EFF] px-6 font-inter text-[16px] font-medium leading-[24px] text-white transition-colors hover:bg-[#4920EB] sm:w-[278px]"
              >
                Complete Building the Website
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="h-[64px] w-full cursor-pointer rounded-[8px] border border-[#E2E0E6] bg-[#FAFAF8] px-6 font-inter text-[16px] font-normal leading-[24px] text-[#353241] transition-colors hover:bg-[#F1F0EC] sm:flex-1"
              >
                Skip to Dashboard
              </button>
            </div>
          </div>

          {/* Right: Customization Panel + Lower Feature List Card */}
          <div className="flex w-full max-w-[512px] flex-col gap-[13px] lg:w-[512px] lg:shrink-0">
            {/* Customize Card */}
            <section className="flex flex-col gap-[24px] rounded-[16px] border border-[#E2E0E6] bg-white p-[28px] shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
              <div>
                <h2 className="font-inter text-[20px] font-bold leading-[1.25] text-[#353241]">
                  Make it yours
                </h2>
                <p className="mt-[4px] font-inter text-[13px] font-normal leading-[1.45] text-[#5F5F69]">
                  Pick a look for your site. You can change this anytime.
                </p>
              </div>

              {/* Color Swatches */}
              <div>
                <p className="font-inter text-[13px] font-semibold leading-[1.3] text-[#353241]">
                  Color
                </p>
                <div className="mt-[12px] flex flex-wrap items-center gap-[16px]">
                  {COLOR_SWATCH_ORDER.map((colorKey) => {
                    const theme = WEBSITE_COLOR_THEMES[colorKey];
                    const isSelected = selectedColor === colorKey;
                    return (
                      <button
                        key={colorKey}
                        type="button"
                        onClick={() => handleSelectColor(colorKey)}
                        aria-pressed={isSelected}
                        className="flex cursor-pointer flex-col items-center gap-[6px] focus:outline-none"
                      >
                        <span
                          className={`flex h-[48px] w-[48px] items-center justify-center rounded-full border-2 transition-colors ${
                            isSelected
                              ? 'border-[#17171C]'
                              : 'border-transparent hover:border-[#E2E0E6]'
                          }`}
                        >
                          <span
                            className="h-[36px] w-[36px] rounded-full"
                            style={{ backgroundColor: theme.hex }}
                          />
                        </span>
                        <span
                          className={`font-inter text-[11px] leading-[1.2] ${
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
                <p className="font-inter text-[13px] font-semibold leading-[1.3] text-[#353241]">
                  Font
                </p>
                <div className="mt-[10px] flex flex-col gap-[10px]">
                  {FONT_OPTION_ORDER.map((fontKey) => {
                    const isSelected = selectedFont === fontKey;
                    return (
                      <button
                        key={fontKey}
                        type="button"
                        onClick={() => handleSelectFont(fontKey)}
                        aria-pressed={isSelected}
                        className={`flex w-full cursor-pointer items-center gap-[12px] rounded-[10px] bg-[#F1F0EC] px-[14px] py-[10px] text-left transition-colors ${
                          isSelected
                            ? 'border-[1.5px] border-[#17171C]'
                            : 'border border-[#E2E0E6] hover:border-[#C9C6D0]'
                        }`}
                      >
                        <span
                          className="w-[26px] shrink-0 text-[18px] font-semibold leading-none text-[#353241]"
                          style={{ fontFamily: WEBSITE_FONT_FAMILIES[fontKey] }}
                        >
                          Aa
                        </span>
                        <span className="font-inter text-[13px] font-medium leading-[1.3] text-[#353241]">
                          {fontKey}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Lower Feature List Card */}
            <section className="flex flex-col gap-[24px] rounded-[16px] border border-[#E2E0E6] bg-white p-[28px] shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
              {FEATURE_ITEMS.map(({ id, label, Icon }) => (
                <div key={id} className="flex items-center gap-[14px]">
                  <Icon
                    size={19}
                    weight="regular"
                    className="shrink-0 text-[#353241]"
                    aria-hidden="true"
                  />
                  <span className="font-inter text-[16px] font-normal leading-[1.4] text-[#5F5F69]">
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
