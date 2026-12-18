import { useState } from 'react';
import {
  CaretDown,
  ChartBar,
  ChatCircle,
  Check,
  Heart,
  Lock,
  Play,
  PushPin,
  SealCheck,
} from '@phosphor-icons/react';
import type { WebsiteColorTheme, WebsiteFontTheme } from '../../context/AppContext';
import { WEBSITE_COLOR_THEMES, WEBSITE_FONT_FAMILIES } from './websiteTheme';

type FeedFilter = 'All' | 'Members Only' | 'Public';

interface FeedPostItem {
  id: string;
  timestamp: string;
  visibility: 'Public' | 'Members Only';
  pinned?: boolean;
  badge?: { label: string; bg: string; text: string };
  kind:
    | 'collage-5'
    | 'text-long'
    | 'ppv-video'
    | 'poll'
    | 'locked-collage'
    | 'photo';
  caption: string;
  likes: number;
  comments: number;
}

const HIGHLIGHTS = ['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tips'] as const;

const UPCOMING_EVENTS = [
  {
    title: 'Live Q&A: Building a Slow Morning Routine',
    schedule: 'Sun, Aug 24 · 7:00 PM',
  },
  {
    title: 'Gentle Mobility & Breath Reset Session',
    schedule: 'Wed, Aug 27 · 6:30 PM',
  },
  {
    title: 'Behind the Lens: Creator Studio Setup',
    schedule: 'Sun, Aug 31 · 5:00 PM',
  },
] as const;

const FEED_POSTS: FeedPostItem[] = [
  {
    id: 'post-1',
    timestamp: '1h ago',
    visibility: 'Public',
    pinned: true,
    kind: 'collage-5',
    caption: 'Sunday market haul + what’s in my studio bag this week',
    likes: 142,
    comments: 18,
  },
  {
    id: 'post-2',
    timestamp: '2h ago',
    visibility: 'Public',
    kind: 'text-long',
    caption:
      'Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the...',
    likes: 96,
    comments: 14,
  },
  {
    id: 'post-3',
    timestamp: '2 days ago',
    visibility: 'Members Only',
    badge: { label: 'PPV', bg: '#FCE9E9', text: '#9C2227' },
    kind: 'ppv-video',
    caption: 'Full studio walkthrough + gear list (members bonus cut)',
    likes: 88,
    comments: 9,
  },
  {
    id: 'post-4',
    timestamp: '2d ago',
    visibility: 'Public',
    kind: 'poll',
    caption: 'Which workout style should I cover next week?',
    likes: 112,
    comments: 31,
  },
  {
    id: 'post-5',
    timestamp: '4 days ago',
    visibility: 'Members Only',
    badge: { label: 'Members', bg: '#FCF2E0', text: '#8A5B0A' },
    kind: 'locked-collage',
    caption: 'Behind the scenes prepping for next month’s workshop',
    likes: 75,
    comments: 7,
  },
  {
    id: 'post-6',
    timestamp: '6d ago',
    visibility: 'Public',
    kind: 'photo',
    caption: 'Morning routine flatlay',
    likes: 256,
    comments: 22,
  },
];

export interface WebsiteBrowserPreviewProps {
  displayName: string;
  username: string;
  avatarUrl: string | null;
  colorTheme: WebsiteColorTheme;
  fontTheme: WebsiteFontTheme;
}

export function WebsiteBrowserPreview({
  displayName,
  username,
  avatarUrl,
  colorTheme,
  fontTheme,
}: WebsiteBrowserPreviewProps) {
  const [activeFilter, setActiveFilter] = useState<FeedFilter>('All');
  const [bioExpanded, setBioExpanded] = useState(false);
  const [expandedTextPost, setExpandedTextPost] = useState(false);
  const [activeEventIndex, setActiveEventIndex] = useState(0);
  const [remindedEvents, setRemindedEvents] = useState<Record<number, boolean>>({});
  const [selectedPollOption, setSelectedPollOption] = useState<'hiit' | 'yoga'>('hiit');

  const palette = WEBSITE_COLOR_THEMES[colorTheme];
  const previewFontFamily = WEBSITE_FONT_FAMILIES[fontTheme];
  const resolvedAvatar = avatarUrl || '/images/preview-avatar-40341a.png';
  const filteredPosts =
    activeFilter === 'All'
      ? FEED_POSTS
      : FEED_POSTS.filter((post) => post.visibility === activeFilter);

  const currentEvent = UPCOMING_EVENTS[activeEventIndex];
  const isReminded = Boolean(remindedEvents[activeEventIndex]);

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[14px] border border-[#E2E0E6] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
      {/* Top Browser Bar (dots + left-aligned URL pill) */}
      <div className="flex h-[34px] shrink-0 items-center justify-start gap-2.5 border-b border-[#E2E0E6] bg-[#F1F0EC] px-3.5">
        <div className="flex items-center gap-[6px]" aria-hidden="true">
          <span className="h-[7px] w-[7px] rounded-full bg-[#D1D1D1]" />
          <span className="h-[7px] w-[7px] rounded-full bg-[#D1D1D1]" />
          <span className="h-[7px] w-[7px] rounded-full bg-[#D1D1D1]" />
        </div>
        <div className="max-w-[240px] truncate rounded-full bg-white px-2.5 py-[3.5px] font-inter text-[10px] leading-none text-[#6C6C77] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          creators.app/{username}
        </div>
      </div>

      {/* Scaled Miniature Creator Page Preview (no internal scrollbar) */}
      <div
        className="w-full overflow-hidden bg-white [&_h1]:[font-family:inherit] [&_h2]:[font-family:inherit] [&_h3]:[font-family:inherit] [&_h4]:[font-family:inherit]"
        style={{ fontFamily: previewFontFamily }}
      >
        {/* Preview Navbar */}
        <div className="flex h-[32px] items-center justify-between border-b border-[#E2E0E6] bg-white px-4 sm:px-[22px]">
          <div className="flex h-full items-center gap-3.5">
            <button
              type="button"
              onClick={() => setActiveFilter('All')}
              className={`relative flex h-full cursor-pointer items-center text-[9.5px] font-medium transition-colors ${
                activeFilter !== 'Members Only'
                  ? 'text-[#18171D]'
                  : 'text-[#5F5F69] hover:text-[#18171D]'
              }`}
            >
              Home
              {activeFilter !== 'Members Only' && (
                <span
                  className="absolute right-0 bottom-0 left-0 h-[1.5px] rounded-full"
                  style={{ backgroundColor: palette.hex }}
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('Members Only')}
              className={`relative flex h-full cursor-pointer items-center text-[9.5px] font-medium transition-colors ${
                activeFilter === 'Members Only'
                  ? 'text-[#18171D]'
                  : 'text-[#5F5F69] hover:text-[#18171D]'
              }`}
            >
              Exclusive
              {activeFilter === 'Members Only' && (
                <span
                  className="absolute right-0 bottom-0 left-0 h-[1.5px] rounded-full"
                  style={{ backgroundColor: palette.hex }}
                />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="cursor-default px-1.5 py-0.5 text-[9px] font-medium text-[#353241]">
              Log In
            </span>
            <span
              className="inline-flex h-[18px] items-center rounded-[4px] px-2 text-[9px] font-medium text-white transition-colors"
              style={{ backgroundColor: palette.hex }}
            >
              Join
            </span>
            <img
              src="/images/preview-share-icon.svg"
              alt="Share profile"
              className="h-[16px] w-[16px] shrink-0"
            />
          </div>
        </div>

        {/* 3-Column Creator Preview Body */}
        <div className="grid grid-cols-1 items-start gap-[11px] overflow-hidden px-4 pt-[12px] pb-[14px] sm:h-[404px] sm:grid-cols-[164px_minmax(0,1fr)_136px] sm:px-[22px]">
          {/* Column 1: Profile Card + Highlights */}
          <aside className="flex flex-col gap-[8px]">
            <div className="overflow-hidden rounded-[10px] bg-[#F1F0EC]">
              <div className="relative h-[126px] w-full overflow-hidden">
                <img
                  src="/images/preview-cover.png"
                  alt={`${displayName} cover`}
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(0, 0, 0, 0) 55%, rgba(0, 0, 0, 0.35) 100%)',
                  }}
                />
              </div>

              {/* Centered overlapping circular avatar */}
              <div
                className="relative z-10 mx-auto -mt-[24px] h-[48px] w-[48px] overflow-hidden rounded-full bg-white shadow-xs transition-colors"
                style={{ border: `2px solid ${palette.hex}` }}
              >
                <img
                  src={resolvedAvatar}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="px-[10px] pt-[6px] pb-[10px] text-center">
                <div className="flex items-center justify-center gap-[3px]">
                  <span className="truncate text-[11.5px] font-bold leading-[1.2] text-[#353241]">
                    {displayName}
                  </span>
                  <SealCheck
                    size={11}
                    weight="fill"
                    color={palette.hex}
                    className="shrink-0"
                  />
                </div>

                <p className="mt-[4px] text-[9px] leading-[1.38] text-[#5F5F69]">
                  Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s
                  helping me build a life that feels good, one mindful step at a time{' '}
                  {bioExpanded && '— weekly breathwork notes and live Sunday resets. '}
                  <button
                    type="button"
                    onClick={() => setBioExpanded((prev) => !prev)}
                    className="inline cursor-pointer font-semibold text-[#18171D] hover:underline"
                  >
                    {bioExpanded ? 'see less' : 'see more'}
                  </button>
                </p>

                <div className="mt-[8px] flex items-center gap-[5px]">
                  <button
                    type="button"
                    className="flex h-[22px] flex-1 cursor-default items-center justify-center rounded-[5px] px-[6px] text-[9px] font-medium text-white transition-colors"
                    style={{ backgroundColor: palette.hex }}
                  >
                    Send Enquiry
                  </button>
                  <button
                    type="button"
                    className="flex h-[22px] cursor-default items-center gap-[2px] rounded-[5px] border border-[#E2E0E6] bg-white px-[6px] text-[9px] font-medium text-[#353241]"
                  >
                    <span>Connect</span>
                    <CaretDown size={9} />
                  </button>
                </div>
              </div>
            </div>

            {/* Highlights Row */}
            <div className="rounded-[8px] bg-[#F1F0EC] p-[9px]">
              <h3 className="text-[9.5px] font-semibold leading-none text-[#353241]">
                Highlights
              </h3>
              <div className="mt-[6px] grid grid-cols-6 gap-[3px]">
                {HIGHLIGHTS.map((item) => (
                  <div key={item} className="flex flex-col items-center gap-[3px]">
                    <div className="flex h-[20px] w-[20px] items-center justify-center overflow-hidden rounded-[4px] border border-[#E2E0E6]/70 bg-white p-[2px]">
                      <img
                        src="/images/brand-mark.png"
                        alt={item}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span className="truncate text-[7.5px] leading-none text-[#5F5F69]">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Column 2: Posts Feed */}
          <section className="flex min-w-0 flex-col">
            <div className="flex items-center gap-[5px]">
              {(['All', 'Members Only', 'Public'] as const).map((pill) => {
                const isActive = activeFilter === pill;
                return (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => setActiveFilter(pill)}
                    className={`cursor-pointer rounded-full px-[8px] py-[3px] text-[9px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#18171D] text-white'
                        : 'bg-[#F1F0EC] text-[#5F5F69] hover:text-[#353241]'
                    }`}
                  >
                    {pill}
                  </button>
                );
              })}
            </div>

            <h3 className="mt-[8px] text-[10.5px] font-semibold leading-none text-[#353241]">
              Recent
            </h3>

            <div className="mt-[6px] flex flex-col gap-[8px]">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-[8px] border border-[#E2E0E6] bg-white p-[8px]"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex min-w-0 items-center gap-[5px]">
                      <img
                        src={resolvedAvatar}
                        alt={displayName}
                        className="h-[18px] w-[18px] shrink-0 rounded-full object-cover"
                      />
                      <div className="flex min-w-0 items-center gap-[3px]">
                        <span className="truncate text-[9px] font-semibold text-[#353241]">
                          {displayName}
                        </span>
                        <span className="shrink-0 text-[8.5px] text-[#6C6C77]">
                          · {post.timestamp}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-[3px]">
                      {post.pinned && (
                        <span className="inline-flex items-center gap-[2.5px] rounded-full bg-[#F1F0EC] px-[5px] py-[1.5px] text-[8px] font-medium text-[#5F5F69]">
                          <PushPin size={7.5} weight="fill" />
                          Pinned
                        </span>
                      )}
                      {post.badge && (
                        <span
                          className="inline-flex items-center rounded-full px-[5px] py-[1.5px] text-[8px] font-semibold"
                          style={{
                            backgroundColor: post.badge.bg,
                            color: post.badge.text,
                          }}
                        >
                          {post.badge.label}
                        </span>
                      )}
                    </div>
                  </div>

                  {post.kind === 'collage-5' && (
                    <div className="mt-[6px] grid h-[108px] grid-cols-2 gap-[2.5px] overflow-hidden rounded-[6px]">
                      <div className="h-full w-full bg-[#D0CECB]" />
                      <div className="grid grid-cols-2 grid-rows-2 gap-[2.5px]">
                        <div className="bg-[#D0CECB]" />
                        <div className="bg-[#D0CECB]" />
                        <div className="bg-[#D0CECB]" />
                        <div className="relative flex items-center justify-center bg-[#D0CECB]">
                          <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-[10.5px] font-bold text-white">
                            +3
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {post.kind === 'text-long' && (
                    <p className="mt-[5px] text-[9.5px] leading-[1.42] text-[#353241]">
                      {post.caption}{' '}
                      {expandedTextPost &&
                        'most consistent teachers are simply the ones who keep showing up gently.'}{' '}
                      <button
                        type="button"
                        onClick={() => setExpandedTextPost((prev) => !prev)}
                        className="cursor-pointer font-semibold text-[#18171D] hover:underline"
                      >
                        {expandedTextPost ? 'see less' : 'see more'}
                      </button>
                    </p>
                  )}

                  {post.kind === 'ppv-video' && (
                    <div className="relative mt-[6px] flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-[6px] bg-[#242429] text-white">
                      <div className="inline-flex items-center gap-[4px] rounded-full bg-white/15 px-[8px] py-[4px] text-[8.5px] font-medium backdrop-blur-xs">
                        <Lock size={9.5} weight="fill" />
                        <span>Unlock · ₹99</span>
                      </div>
                      <span className="absolute right-[5px] bottom-[5px] flex items-center gap-1 rounded-[3px] bg-black/65 px-[4px] py-[1.5px] text-[7.5px] font-medium text-white">
                        <Play size={7} weight="fill" /> 0:32
                      </span>
                    </div>
                  )}

                  {post.kind === 'poll' && (
                    <div className="mt-[6px] flex flex-col gap-[5px]">
                      <button
                        type="button"
                        onClick={() => setSelectedPollOption('hiit')}
                        className="relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-[5px] border border-[#E2E0E6] px-[7px] py-[4px] text-left text-[9px]"
                      >
                        <span
                          className="absolute inset-y-0 left-0 transition-all"
                          style={{
                            width: selectedPollOption === 'hiit' ? '62%' : '58%',
                            backgroundColor: palette.softHex,
                          }}
                        />
                        <span className="relative font-medium text-[#353241]">HIIT</span>
                        <span className="relative font-semibold text-[#353241]">62%</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPollOption('yoga')}
                        className="relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-[5px] border border-[#E2E0E6] px-[7px] py-[4px] text-left text-[9px]"
                      >
                        <span
                          className="absolute inset-y-0 left-0 transition-all"
                          style={{
                            width: selectedPollOption === 'yoga' ? '42%' : '38%',
                            backgroundColor: palette.softHex,
                          }}
                        />
                        <span className="relative font-medium text-[#353241]">Yoga Flow</span>
                        <span className="relative font-semibold text-[#353241]">38%</span>
                      </button>
                    </div>
                  )}

                  {post.kind === 'locked-collage' && (
                    <div className="relative mt-[6px] grid h-[108px] grid-cols-2 gap-[2.5px] overflow-hidden rounded-[6px]">
                      <div className="bg-[#D0CECB]" />
                      <div className="grid grid-cols-2 grid-rows-2 gap-[2.5px]">
                        <div className="bg-[#D0CECB]" />
                        <div className="bg-[#D0CECB]" />
                        <div className="bg-[#D0CECB]" />
                        <div className="bg-[#D0CECB]" />
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center bg-[#18171D]/45 backdrop-blur-[2px]">
                        <span className="inline-flex items-center gap-[4px] rounded-full bg-white px-[8px] py-[4px] text-[8.5px] font-semibold text-[#18171D] shadow-xs">
                          <Lock size={9} weight="fill" />
                          Unlock · ₹99
                        </span>
                      </div>
                    </div>
                  )}

                  {post.kind === 'photo' && (
                    <div className="mt-[6px] overflow-hidden rounded-[6px]">
                      <img
                        src="/images/preview-flatlay-418756.png"
                        alt={post.caption}
                        className="h-[108px] w-full object-cover"
                      />
                    </div>
                  )}

                  {post.kind !== 'text-long' && (
                    <p className="mt-[5px] text-[9px] leading-[1.35] text-[#353241]">
                      {post.caption}
                    </p>
                  )}

                  <div className="mt-[5px] flex items-center gap-[10px] text-[8.5px] text-[#6C6C77]">
                    <span className="inline-flex items-center gap-[2.5px]">
                      <Heart size={9.5} />
                      {post.likes}
                    </span>
                    <span className="inline-flex items-center gap-[2.5px]">
                      <ChatCircle size={9.5} />
                      {post.comments}
                    </span>
                    {post.kind === 'poll' && (
                      <span className="ml-auto inline-flex items-center gap-[2.5px]">
                        <ChartBar size={9.5} />
                        84 votes
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Column 3: Upcoming Event Banner + Subscription Tiers */}
          <aside className="flex flex-col">
            <div
              className="flex min-h-[122px] flex-col justify-between rounded-[10px] p-[9px] text-white transition-all"
              style={{ background: palette.eventGradient }}
            >
              <div>
                <div className="flex items-center gap-[4px]">
                  <span className="h-[4.5px] w-[4.5px] rounded-full bg-[#FF6666]" />
                  <span className="text-[7.5px] font-semibold tracking-[0.06em] text-white/90 uppercase">
                    UPCOMING EVENT
                  </span>
                </div>
                <p className="mt-[5px] text-[9.5px] font-semibold leading-[1.3] text-white">
                  {currentEvent.title}
                </p>
                <p className="mt-[3px] text-[8px] text-white/75">{currentEvent.schedule}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setRemindedEvents((prev) => ({
                    ...prev,
                    [activeEventIndex]: !prev[activeEventIndex],
                  }))
                }
                className="mt-[8px] inline-flex w-full cursor-pointer items-center justify-center gap-[3px] rounded-[5px] bg-white px-[6px] py-[4.5px] text-[8.5px] font-medium text-[#18171D] transition-opacity hover:opacity-95"
              >
                {isReminded && <Check size={9} weight="bold" />}
                <span>{isReminded ? 'Reminder Set' : 'Set Reminder'}</span>
              </button>
            </div>

            <div className="mt-[5px] flex items-center justify-center gap-[4px]">
              {UPCOMING_EVENTS.map((ev, index) => (
                <button
                  key={ev.title}
                  type="button"
                  aria-label={`Event ${index + 1}`}
                  onClick={() => setActiveEventIndex(index)}
                  className={`h-[4.5px] w-[4.5px] cursor-pointer rounded-full transition-colors ${
                    index === activeEventIndex ? 'bg-[#353241]' : 'bg-[#E2E0E6]'
                  }`}
                />
              ))}
            </div>

            {/* Subscriptions */}
            <div className="mt-[10px]">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-semibold text-[#353241]">Subscriptions</h3>
                <span className="text-[8.5px] text-[#6C6C77]">View all ›</span>
              </div>

              <div className="mt-[6px] flex flex-col gap-[6px]">
                <div className="rounded-[8px] border border-[#E2E0E6] bg-white p-[7.5px]">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-[9.5px] font-semibold text-[#353241]">Community</span>
                    <span className="text-[8.5px] font-semibold text-[#353241]">₹199/mo</span>
                  </div>
                  <p className="mt-[1.5px] text-[8px] text-[#6C6C77]">Community posts &amp; Lives</p>
                  <button
                    type="button"
                    className="mt-[5px] w-full cursor-default rounded-[4px] py-[4px] text-[8.5px] font-medium text-white transition-colors"
                    style={{ backgroundColor: palette.hex }}
                  >
                    Subscribe
                  </button>
                </div>

                <div className="rounded-[8px] border border-[#E2E0E6] bg-white p-[7.5px]">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-[9.5px] font-semibold text-[#353241]">Inner Circle</span>
                    <span className="text-[8.5px] font-semibold text-[#353241]">₹599/mo</span>
                  </div>
                  <p className="mt-[1.5px] text-[8px] text-[#6C6C77]">Everything + 1:1 access</p>
                  <button
                    type="button"
                    className="mt-[5px] w-full cursor-default rounded-[4px] py-[4px] text-[8.5px] font-medium text-white transition-colors"
                    style={{ backgroundColor: palette.hex }}
                  >
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
