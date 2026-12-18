import { useState } from 'react';
import {
  CaretDown,
  ChartBar,
  ChatCircle,
  Check,
  Heart,
  Lightning,
  Lock,
  Play,
  PushPin,
  SealCheck,
  Sparkle,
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
    | 'collage-3'
    | 'video-vertical'
    | 'text-short'
    | 'ppv-video'
    | 'poll'
    | 'locked-collage'
    | 'audio'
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
    timestamp: '5h ago',
    visibility: 'Public',
    kind: 'collage-3',
    caption: 'Studio shoot',
    likes: 214,
    comments: 29,
  },
  {
    id: 'post-4',
    timestamp: '18h ago',
    visibility: 'Public',
    kind: 'video-vertical',
    caption: 'Quick tip: reset your breath before a hard set',
    likes: 178,
    comments: 11,
  },
  {
    id: 'post-5',
    timestamp: '20h ago',
    visibility: 'Public',
    badge: { label: 'New Post', bg: '#E6ECFF', text: '#3753CA' },
    kind: 'text-short',
    caption: '“Zone 2 cardio this week — who’s in?”',
    likes: 64,
    comments: 23,
  },
  {
    id: 'post-6',
    timestamp: '2 days ago',
    visibility: 'Members Only',
    badge: { label: 'PPV', bg: '#FCE9E9', text: '#9C2227' },
    kind: 'ppv-video',
    caption: 'Full studio walkthrough + gear list (members bonus cut)',
    likes: 88,
    comments: 9,
  },
  {
    id: 'post-7',
    timestamp: '2d ago',
    visibility: 'Public',
    kind: 'poll',
    caption: 'Which workout style should I cover next week?',
    likes: 112,
    comments: 31,
  },
  {
    id: 'post-8',
    timestamp: '4 days ago',
    visibility: 'Members Only',
    badge: { label: 'Members', bg: '#FCF2E0', text: '#8A5B0A' },
    kind: 'locked-collage',
    caption: 'Behind the scenes prepping for next month’s workshop',
    likes: 75,
    comments: 7,
  },
  {
    id: 'post-9',
    timestamp: '4d ago',
    visibility: 'Public',
    kind: 'audio',
    caption: 'Voice note: staying consistent when motivation dips',
    likes: 134,
    comments: 16,
  },
  {
    id: 'post-10',
    timestamp: '6d ago',
    visibility: 'Public',
    kind: 'photo',
    caption: 'Morning routine flatlay',
    likes: 256,
    comments: 22,
  },
];

const AUDIO_WAVE_HEIGHTS = [7, 12, 9, 15, 11, 16, 8, 14, 17, 10, 13, 16, 9, 12, 7, 14, 10, 8, 12, 6];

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
    <div className="flex h-[763px] w-full max-w-[800px] flex-col overflow-hidden rounded-[16px] border border-[#E2E0E6] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
      {/* Top browser bar */}
      <div className="flex h-[44px] shrink-0 items-center gap-[12px] border-b border-[#E2E0E6] bg-[#F1F0EC] px-[16px]">
        <div className="flex items-center gap-[8px]" aria-hidden="true">
          <span className="h-[8px] w-[8px] rounded-full bg-[#D1D1D1]" />
          <span className="h-[8px] w-[8px] rounded-full bg-[#D1D1D1]" />
          <span className="h-[8px] w-[8px] rounded-full bg-[#D1D1D1]" />
        </div>
        <div className="flex flex-1 justify-center">
          <div className="rounded-full bg-white px-[14px] py-[5px] font-inter text-[12px] leading-none text-[#6C6C77] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            creators.app/{username}
          </div>
        </div>
        <div className="w-[40px]" aria-hidden="true" />
      </div>

      {/* Live Preview Viewport */}
      <div
        className="flex-1 overflow-x-auto overflow-y-auto bg-white"
        style={{ fontFamily: previewFontFamily }}
      >
        <div className="min-w-[720px]">
          {/* Preview Sticky Navbar */}
          <div className="sticky top-0 z-20 flex h-[40px] items-center justify-between border-b border-[#E2E0E6] bg-white/95 px-[44px] backdrop-blur-xs">
            <div className="flex h-full items-center gap-[16px]">
              <button
                type="button"
                onClick={() => setActiveFilter('All')}
                className={`relative flex h-full cursor-pointer items-center text-[11px] font-medium transition-colors ${
                  activeFilter !== 'Members Only' ? 'text-[#18171D]' : 'text-[#5F5F69] hover:text-[#18171D]'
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
                className={`relative flex h-full cursor-pointer items-center text-[11px] font-medium transition-colors ${
                  activeFilter === 'Members Only' ? 'text-[#18171D]' : 'text-[#5F5F69] hover:text-[#18171D]'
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

            <div className="flex items-center gap-[8px]">
              <span className="cursor-default px-[6px] py-[4px] text-[10.5px] font-medium text-[#353241]">
                Log In
              </span>
              <span
                className="inline-flex h-[22px] items-center rounded-[5px] px-[10px] text-[10.5px] font-medium text-white transition-colors"
                style={{ backgroundColor: palette.hex }}
              >
                Join
              </span>
              <img
                src="/images/preview-share-icon.svg"
                alt="Share profile"
                className="h-[20px] w-[20px] shrink-0"
              />
            </div>
          </div>

          {/* 3-Column Creator Page Grid */}
          <div className="grid grid-cols-[211px_minmax(0,1fr)_165px] items-start gap-[13px] px-[44px] pt-[16px] pb-[22px]">
            {/* Column 1: Profile + Highlights */}
            <aside className="flex flex-col gap-[10px]">
              <div className="overflow-hidden rounded-t-[13px] rounded-b-[9px] bg-[#F1F0EC]">
                <div className="relative h-[220px] w-full overflow-hidden">
                  <img
                    src="/images/preview-cover.png"
                    alt={`${displayName} cover`}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(0, 0, 0, 0) 45%, rgba(0, 0, 0, 0.62) 100%)',
                    }}
                  />
                  <div
                    className="absolute bottom-[10px] left-[10px] h-[59px] w-[59px] overflow-hidden rounded-full bg-white shadow-sm transition-colors"
                    style={{ border: `2px solid ${palette.hex}` }}
                  >
                    <img
                      src={resolvedAvatar}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="px-[12px] pt-[11px] pb-[13px]">
                  <div className="flex items-center gap-[4px]">
                    <span className="truncate text-[14.5px] font-bold leading-[1.2] text-[#353241]">
                      {displayName}
                    </span>
                    <SealCheck
                      size={13.5}
                      weight="fill"
                      color={palette.hex}
                      className="shrink-0"
                    />
                  </div>

                  <p className="mt-[6px] text-[10px] leading-[1.45] text-[#5F5F69]">
                    Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s
                    helping me build a life that feels good, one mindful step at a time{' '}
                    {bioExpanded &&
                      '— weekly breathwork notes, studio playlists, and live Sunday resets. '}
                    <button
                      type="button"
                      onClick={() => setBioExpanded((prev) => !prev)}
                      className="inline cursor-pointer font-semibold text-[#18171D] hover:underline"
                    >
                      {bioExpanded ? 'see less' : 'see more'}
                    </button>
                  </p>

                  <div className="mt-[10px] flex items-center gap-[6px]">
                    <button
                      type="button"
                      className="flex h-[26px] flex-1 cursor-default items-center justify-center rounded-[6px] px-[8px] text-[10px] font-medium text-white transition-colors"
                      style={{ backgroundColor: palette.hex }}
                    >
                      Send Enquiry
                    </button>
                    <button
                      type="button"
                      className="flex h-[26px] cursor-default items-center gap-[3px] rounded-[6px] border border-[#E2E0E6] bg-white px-[8px] text-[10px] font-medium text-[#353241]"
                    >
                      <span>Connect</span>
                      <CaretDown size={10} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Highlights Box */}
              <div className="rounded-[8.8px] bg-[#F1F0EC] p-[11px]">
                <h3 className="text-[10.5px] font-semibold text-[#353241]">Highlights</h3>
                <div className="mt-[8px] grid grid-cols-6 gap-[4px]">
                  {HIGHLIGHTS.map((item) => (
                    <div key={item} className="flex flex-col items-center gap-[4px]">
                      <div className="flex h-[26px] w-[26px] items-center justify-center overflow-hidden rounded-[6px] border border-[#E2E0E6]/70 bg-white p-[3px]">
                        <img
                          src="/images/brand-mark.png"
                          alt={item}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="truncate text-[8px] text-[#5F5F69]">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            {/* Column 2: Posts Feed */}
            <section className="flex min-w-0 flex-col">
              {/* Filter Pills */}
              <div className="flex items-center gap-[6px]">
                {(['All', 'Members Only', 'Public'] as const).map((pill) => {
                  const isActive = activeFilter === pill;
                  return (
                    <button
                      key={pill}
                      type="button"
                      onClick={() => setActiveFilter(pill)}
                      className={`cursor-pointer rounded-full px-[10px] py-[4px] text-[10px] font-medium transition-colors ${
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

              <h3 className="mt-[12px] text-[11.5px] font-semibold text-[#353241]">Recent</h3>

              <div className="mt-[8px] flex flex-col gap-[12px]">
                {filteredPosts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-[10px] border border-[#E2E0E6] bg-white p-[10px]"
                  >
                    {/* Post header */}
                    <div className="flex items-center justify-between gap-[6px]">
                      <div className="flex min-w-0 items-center gap-[6px]">
                        <img
                          src={resolvedAvatar}
                          alt={displayName}
                          className="h-[22px] w-[22px] shrink-0 rounded-full object-cover"
                        />
                        <div className="flex min-w-0 items-center gap-[4px]">
                          <span className="truncate text-[10px] font-semibold text-[#353241]">
                            {displayName}
                          </span>
                          <span className="shrink-0 text-[9px] text-[#6C6C77]">
                            · {post.timestamp}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-[4px]">
                        {post.pinned && (
                          <span className="inline-flex items-center gap-[3px] rounded-full bg-[#F1F0EC] px-[6px] py-[2px] text-[8.5px] font-medium text-[#5F5F69]">
                            <PushPin size={8.5} weight="fill" />
                            Pinned
                          </span>
                        )}
                        {post.badge && (
                          <span
                            className="inline-flex items-center rounded-full px-[6px] py-[2px] text-[8.5px] font-semibold"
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

                    {/* Post media / body */}
                    {post.kind === 'collage-5' && (
                      <div className="mt-[8px] grid h-[138px] grid-cols-2 gap-[3px] overflow-hidden rounded-[8px]">
                        <div className="h-full w-full bg-[#D0CECB]" />
                        <div className="grid grid-cols-2 grid-rows-2 gap-[3px]">
                          <div className="bg-[#D0CECB]" />
                          <div className="bg-[#D0CECB]" />
                          <div className="bg-[#D0CECB]" />
                          <div className="relative flex items-center justify-center bg-[#D0CECB]">
                            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-[12px] font-bold text-white">
                              +3
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {post.kind === 'text-long' && (
                      <p className="mt-[7px] text-[10.5px] leading-[1.48] text-[#353241]">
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

                    {post.kind === 'collage-3' && (
                      <div className="mt-[8px] grid h-[112px] grid-cols-3 gap-[3px] overflow-hidden rounded-[8px]">
                        <div className="col-span-2 bg-[#D0CECB]" />
                        <div className="grid grid-rows-2 gap-[3px]">
                          <div className="bg-[#D0CECB]" />
                          <div className="bg-[#D0CECB]" />
                        </div>
                      </div>
                    )}

                    {post.kind === 'video-vertical' && (
                      <div className="mt-[8px] flex justify-start">
                        <div className="relative flex aspect-[9/16] w-[108px] items-center justify-center overflow-hidden rounded-[8px] bg-[#242429]">
                          <div className="flex h-[28px] w-[28px] items-center justify-center rounded-full bg-white/90 text-[#18171D]">
                            <Play size={12} weight="fill" />
                          </div>
                          <span className="absolute right-[6px] bottom-[6px] rounded-[4px] bg-black/65 px-[5px] py-[2px] text-[8.5px] font-medium text-white">
                            0:48
                          </span>
                        </div>
                      </div>
                    )}

                    {post.kind === 'text-short' && (
                      <p className="mt-[7px] text-[11px] font-medium leading-[1.45] text-[#353241]">
                        {post.caption}
                      </p>
                    )}

                    {post.kind === 'ppv-video' && (
                      <div className="relative mt-[8px] flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-[8px] bg-[#242429] text-white">
                        <div className="inline-flex items-center gap-[5px] rounded-full bg-white/15 px-[10px] py-[5px] text-[9.5px] font-medium backdrop-blur-xs">
                          <Lock size={11} weight="fill" />
                          <span>Unlock · ₹99</span>
                        </div>
                        <div className="absolute right-[6px] bottom-[6px] flex items-center gap-[4px]">
                          <span className="rounded-[4px] bg-black/65 px-[5px] py-[2px] text-[8px] font-medium text-white">
                            16:9
                          </span>
                          <span className="rounded-[4px] bg-black/65 px-[5px] py-[2px] text-[8px] font-medium text-white">
                            0:32
                          </span>
                        </div>
                      </div>
                    )}

                    {post.kind === 'poll' && (
                      <div className="mt-[8px] flex flex-col gap-[6px]">
                        <button
                          type="button"
                          onClick={() => setSelectedPollOption('hiit')}
                          className="relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-[6px] border border-[#E2E0E6] px-[8px] py-[6px] text-left text-[10px]"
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
                          className="relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-[6px] border border-[#E2E0E6] px-[8px] py-[6px] text-left text-[10px]"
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
                      <div className="relative mt-[8px] grid h-[132px] grid-cols-2 gap-[3px] overflow-hidden rounded-[8px]">
                        <div className="bg-[#D0CECB]" />
                        <div className="grid grid-cols-2 grid-rows-2 gap-[3px]">
                          <div className="bg-[#D0CECB]" />
                          <div className="bg-[#D0CECB]" />
                          <div className="bg-[#D0CECB]" />
                          <div className="bg-[#D0CECB]" />
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center bg-[#18171D]/45 backdrop-blur-[2px]">
                          <span className="inline-flex items-center gap-[5px] rounded-full bg-white px-[10px] py-[5px] text-[9.5px] font-semibold text-[#18171D] shadow-xs">
                            <Lock size={10.5} weight="fill" />
                            Unlock · ₹99
                          </span>
                        </div>
                      </div>
                    )}

                    {post.kind === 'audio' && (
                      <div className="mt-[8px] flex items-center gap-[8px] rounded-[8px] bg-[#F0EEEB] px-[10px] py-[8px]">
                        <span
                          className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-white"
                          style={{ backgroundColor: palette.hex }}
                        >
                          <Play size={10} weight="fill" />
                        </span>
                        <div className="flex flex-1 items-center gap-[2px]">
                          {AUDIO_WAVE_HEIGHTS.map((barHeight, idx) => (
                            <span
                              key={idx}
                              className="w-[2.5px] rounded-full"
                              style={{
                                height: `${barHeight}px`,
                                backgroundColor: idx < 8 ? palette.hex : '#C4C2BD',
                              }}
                            />
                          ))}
                        </div>
                        <span className="shrink-0 text-[9px] font-medium text-[#5F5F69]">
                          1:12
                        </span>
                      </div>
                    )}

                    {post.kind === 'photo' && (
                      <div className="mt-[8px] overflow-hidden rounded-[8px]">
                        <img
                          src="/images/preview-flatlay-418756.png"
                          alt={post.caption}
                          className="h-[140px] w-full object-cover"
                        />
                      </div>
                    )}

                    {/* Post caption (for media/poll/audio posts) */}
                    {post.kind !== 'text-long' && post.kind !== 'text-short' && (
                      <p className="mt-[7px] text-[10px] leading-[1.4] text-[#353241]">
                        {post.caption}
                      </p>
                    )}

                    {/* Post footer */}
                    <div className="mt-[7px] flex items-center gap-[12px] text-[9px] text-[#6C6C77]">
                      <span className="inline-flex items-center gap-[3px]">
                        <Heart size={10.5} />
                        {post.likes}
                      </span>
                      <span className="inline-flex items-center gap-[3px]">
                        <ChatCircle size={10.5} />
                        {post.comments}
                      </span>
                      {post.kind === 'poll' && (
                        <span className="ml-auto inline-flex items-center gap-[3px]">
                          <ChartBar size={10.5} />
                          84 votes
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Column 3: Announcements + Subscriptions */}
            <aside className="flex flex-col">
              {/* Upcoming Event Gradient Card */}
              <div
                className="flex min-h-[154px] flex-col justify-between rounded-[13px] p-[12px] text-white transition-all"
                style={{ background: palette.eventGradient }}
              >
                <div>
                  <div className="flex items-center gap-[5px]">
                    <span className="h-[5px] w-[5px] rounded-full bg-[#FF6666]" />
                    <span className="text-[8px] font-semibold tracking-[0.06em] text-white/90 uppercase">
                      UPCOMING EVENT
                    </span>
                  </div>
                  <p className="mt-[7px] text-[11px] font-semibold leading-[1.35] text-white">
                    {currentEvent.title}
                  </p>
                  <p className="mt-[4px] text-[9px] text-white/75">{currentEvent.schedule}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setRemindedEvents((prev) => ({
                      ...prev,
                      [activeEventIndex]: !prev[activeEventIndex],
                    }))
                  }
                  className="mt-[10px] inline-flex w-full cursor-pointer items-center justify-center gap-[4px] rounded-[6px] bg-white px-[8px] py-[6px] text-[9.5px] font-medium text-[#18171D] transition-opacity hover:opacity-95"
                >
                  {isReminded && <Check size={10} weight="bold" />}
                  <span>{isReminded ? 'Reminder Set' : 'Set Reminder'}</span>
                </button>
              </div>

              {/* Slider dots */}
              <div className="mt-[7px] flex items-center justify-center gap-[5px]">
                {UPCOMING_EVENTS.map((ev, index) => (
                  <button
                    key={ev.title}
                    type="button"
                    aria-label={`Event ${index + 1}`}
                    onClick={() => setActiveEventIndex(index)}
                    className={`h-[5px] w-[5px] cursor-pointer rounded-full transition-colors ${
                      index === activeEventIndex ? 'bg-[#353241]' : 'bg-[#E2E0E6]'
                    }`}
                  />
                ))}
              </div>

              {/* Subscriptions */}
              <div className="mt-[15px]">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold text-[#353241]">Subscriptions</h3>
                  <span className="text-[9px] text-[#6C6C77]">View all ›</span>
                </div>

                <div className="mt-[8px] flex flex-col gap-[8px]">
                  <div className="rounded-[9px] border border-[#E2E0E6] bg-white p-[9px]">
                    <div className="flex items-baseline justify-between gap-[4px]">
                      <span className="text-[10.5px] font-semibold text-[#353241]">Community</span>
                      <span className="text-[9.5px] font-semibold text-[#353241]">₹199/mo</span>
                    </div>
                    <p className="mt-[2px] text-[9px] text-[#6C6C77]">Community posts &amp; Lives</p>
                    <button
                      type="button"
                      className="mt-[7px] w-full cursor-default rounded-[5px] py-[5px] text-[9.5px] font-medium text-white transition-colors"
                      style={{ backgroundColor: palette.hex }}
                    >
                      Subscribe
                    </button>
                  </div>

                  <div className="rounded-[9px] border border-[#E2E0E6] bg-white p-[9px]">
                    <div className="flex items-baseline justify-between gap-[4px]">
                      <span className="text-[10.5px] font-semibold text-[#353241]">Inner Circle</span>
                      <span className="text-[9.5px] font-semibold text-[#353241]">₹599/mo</span>
                    </div>
                    <p className="mt-[2px] text-[9px] text-[#6C6C77]">Everything + 1:1 access</p>
                    <button
                      type="button"
                      className="mt-[7px] w-full cursor-default rounded-[5px] py-[5px] text-[9.5px] font-medium text-white transition-colors"
                      style={{ backgroundColor: palette.hex }}
                    >
                      Subscribe
                    </button>
                  </div>
                </div>
              </div>

              {/* Floating badge */}
              <div className="mt-[14px] flex justify-end">
                <span className="inline-flex items-center gap-[5px] rounded-full bg-[#18171D] px-[10px] py-[6px] text-[9px] font-medium text-white shadow-sm">
                  <Sparkle size={10} weight="fill" />
                  Create your own website
                </span>
              </div>
            </aside>
          </div>

          {/* Preview Footer */}
          <footer className="flex flex-col items-center gap-[8px] border-t border-[#E2E0E6] px-[44px] py-[16px] text-center">
            <div className="inline-flex items-center gap-[4px] text-[10px] font-semibold text-[#353241]">
              <Lightning size={11} weight="fill" color={palette.hex} />
              <span>Powered by Creator-O</span>
            </div>

            <div className="flex items-center gap-[10px]">
              <img src="/images/preview-social-1.svg" alt="Instagram" className="h-[11px] w-[11px]" />
              <img src="/images/preview-social-2.svg" alt="YouTube" className="h-[11px] w-[11px]" />
              <img src="/images/preview-social-3.svg" alt="TikTok" className="h-[11px] w-[11px]" />
            </div>

            <p className="text-[10px] font-medium text-[#353241]">2.4K Subscribers</p>
            <p className="text-[9.5px] text-[#6C6C77]">
              © 2026 {displayName} · creators.app/{username}
            </p>
            <span className="rounded-full bg-[#F1F0EC] px-[10px] py-[4px] text-[9.5px] font-medium text-[#353241]">
              Create your own website
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}
