"use client";

import { useEffect, useState } from "react";
import { RiAddLine, RiTwitterXLine, RiVerifiedBadgeFill } from "@remixicon/react";

import { CONTAINER, FOCUS, SECTION } from "@/components/application/site/layout-classes";
import { pill } from "@/components/application/site/site-ui";
import { cx } from "@/utils/cx";

// What people posted about Panelo (replies on X, Nov 24-25 and Dec 21, 2026). Panelo's own only, no
// quotes about the makers' other libraries. Every quote is a real public post, copied word for word without its leading
// @mentions (mid-quote trims marked with …), and links to its source. Never add one without its post URL.
// Names and avatars as the accounts show them (checked Nov 27, 2026); an avatar that stops loading falls
// back to initials. The blue check wasn't looked up for the Dec 21 posts, so an unset `verified` there means unknown.

// `verified`: X's blue check on the account, as X showed it on Nov 27, 2026.
type Quote = { name: string; handle: string; role?: string; verified?: boolean; avatar: string; text: string; url: string };

const QUOTES: Quote[] = [
  {
    name: "Terry Carson",
    handle: "mrterrycarson",
    verified: true,
    avatar: "https://pbs.twimg.com/profile_images/833004663142117377/SjMv4aVQ_200x200.jpg",
    text: "This looks like a great tool for building dashboards. I like how it's open source and MIT-licensed.",
    url: "https://x.com/mrterrycarson/status/2125404830999126268",
  },
  {
    name: "daz",
    handle: "dazxlr",
    verified: true,
    avatar: "https://pbs.twimg.com/profile_images/2112226313860009984/9R5zjYbM_200x200.jpg",
    text: "So clean components 😍",
    url: "https://x.com/dazxlr/status/2125233726544298419",
  },
  {
    name: "Aditya Mitra",
    handle: "adityamitrax",
    verified: true,
    avatar: "https://pbs.twimg.com/profile_images/1977715937873698816/GEcWVvQY_200x200.jpg",
    text: "This is so useful... Already a lot of places are popping up on my mind",
    url: "https://x.com/adityamitrax/status/2125470301442183356",
  },
  {
    name: "Nikhil Yadav",
    handle: "nikhilshares",
    verified: true,
    avatar: "https://pbs.twimg.com/profile_images/2112601563261005824/7Ztpkci8_200x200.png",
    text: "Fire speed 🔥",
    url: "https://x.com/nikhilshares/status/2125230674701652250",
  },
  {
    name: "Solheath Studio",
    handle: "koujioe",
    verified: true,
    avatar: "https://pbs.twimg.com/profile_images/2117313142887940096/mkd-ax8B_200x200.jpg",
    text: "that zoom out to thirty dashboards landed",
    url: "https://x.com/koujioe/status/2125311165777539495",
  },
  {
    name: "Nil . Dev .",
    handle: "Nil_phy_dreamer",
    verified: true,
    avatar: "https://pbs.twimg.com/profile_images/2103016892038365184/7e81IYKN_200x200.jpg",
    text: "I need this one badly .....",
    url: "https://x.com/Nil_phy_dreamer/status/2125227791528706438",
  },
  {
    name: "Jay 🦀",
    handle: "radiumcoders",
    verified: true,
    avatar: "https://pbs.twimg.com/profile_images/2122019051845345280/v2-7XVQb_200x200.jpg",
    text: "damn really coooooool 🔥",
    url: "https://x.com/radiumcoders/status/2125227623215476782",
  },
  {
    name: "shivam",
    handle: "shivamrun",
    avatar: "https://pbs.twimg.com/profile_images/2069676508742828033/Ds-Qj_9y_200x200.jpg",
    text: "this is soo good! every time i built a panel or dashboard, i ended up with the same UI and was honestly soo tired of it 😭 thanks for this bro!",
    url: "https://x.com/shivamrun/status/2135015680068219300",
  },
  {
    name: "Ajay Patel",
    handle: "ajaypatel_aj",
    avatar: "https://pbs.twimg.com/profile_images/1957717329397141507/7ctDgOuc_200x200.jpg",
    text: "This looks really interesting! Especially the ability to select elements and make changes directly in the app 👀",
    url: "https://x.com/ajaypatel_aj/status/2135014608973017312",
  },
  {
    name: "Swami",
    handle: "SwamiMalode",
    role: "rareui.com",
    avatar: "https://pbs.twimg.com/profile_images/2053227163412029440/QSl7hA1q_200x200.jpg",
    text: "actually useful stuff, great work bro",
    url: "https://x.com/SwamiMalode/status/2135016678056681950",
  },
  {
    name: "GSR",
    handle: "xgautamsingh",
    avatar: "https://pbs.twimg.com/profile_images/2052655276306923520/q3KUQf8N_200x200.jpg",
    text: "oh this is the one i'm actually gonna install today",
    url: "https://x.com/xgautamsingh/status/2135013464724947363",
  },
  {
    name: "Kenil Sudani",
    handle: "super_kenil",
    avatar: "https://pbs.twimg.com/profile_images/1839135012462944256/b2SMQvmX_200x200.jpg",
    text: "even the free components feels premium 💎",
    url: "https://x.com/super_kenil/status/2135010624799481868",
  },
  {
    name: "Nil . Dev .",
    handle: "Nil_phy_dreamer",
    verified: true,
    avatar: "https://pbs.twimg.com/profile_images/2103016892038365184/7e81IYKN_200x200.jpg",
    text: "This is needed for every Ui work in this agentic era",
    url: "https://x.com/Nil_phy_dreamer/status/2135008956259221546",
  },
  {
    name: "kuro",
    handle: "abue_ammar",
    avatar: "https://pbs.twimg.com/profile_images/2089364157716160512/p8ndYp1H_200x200.jpg",
    text: "oww well polished components",
    url: "https://x.com/abue_ammar/status/2135013148944175265",
  },
  {
    name: "Suraj",
    handle: "surajmaurya_m",
    avatar: "https://pbs.twimg.com/profile_images/2092504823270977536/xL8adz_9_200x200.jpg",
    text: "Wow this is so useful great feature bro",
    url: "https://x.com/surajmaurya_m/status/2135032285502292243",
  },
  {
    name: "Zahle Khan",
    handle: "zahlekhan",
    avatar: "https://pbs.twimg.com/profile_images/1937327287529275398/QjaIWPt8_200x200.jpg",
    text: "Super clean🤌",
    url: "https://x.com/zahlekhan/status/2135048196087017810",
  },
  {
    name: "Harshit",
    handle: "oiharshit",
    avatar: "https://pbs.twimg.com/profile_images/2124777256946212864/44x-8UvG_200x200.jpg",
    text: "Much needed",
    url: "https://x.com/oiharshit/status/2135009502613459098",
  },
  {
    name: "Manthan",
    handle: "ManthanSorkhade",
    avatar: "https://pbs.twimg.com/profile_images/2094408741378797568/RSa1NALn_200x200.jpg",
    text: "Loved this",
    url: "https://x.com/ManthanSorkhade/status/2135030867408154958",
  },
  {
    name: "Taher Hathi",
    handle: "taher_max_",
    avatar: "https://pbs.twimg.com/profile_images/2093676697333923841/k5M4iaU9_200x200.jpg",
    text: "Awesome 🔥",
    url: "https://x.com/taher_max_/status/2135013628210561041",
  },
  {
    name: "Alok",
    handle: "Alok619308",
    avatar: "https://pbs.twimg.com/profile_images/2117528696710201344/PUOPOWgu_200x200.png",
    text: "🔥 amaaaaaaaaazing",
    url: "https://x.com/Alok619308/status/2135011647978934600",
  },
  {
    name: "Andrea Bruno",
    handle: "baronunread",
    avatar: "https://pbs.twimg.com/profile_images/2100932918289788928/hQMlTwdK_200x200.jpg",
    text: "Amazing!",
    url: "https://x.com/baronunread/status/2135025068098929062",
  },
  {
    name: "Dylan | serveros.com",
    handle: "dylanndevs",
    avatar: "https://pbs.twimg.com/profile_images/2118548775388024832/b368Q9gt_200x200.jpg",
    text: "fireee!!!",
    url: "https://x.com/dylanndevs/status/2135014260229226962",
  },
];

// The draft a visitor's post starts from; the brackets are theirs to replace. @shadcnlabs is the account
// the site footer links to, so the post reaches the team.
const POST_DRAFT = "Building with Panelo UI by @shadcnlabs: [what you built, or what you liked]\n\nhttps://paneloui.com";
export const POST_URL = `https://x.com/intent/post?text=${encodeURIComponent(POST_DRAFT)}`;

const initials = (name: string) =>
  name
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

/** The author's X avatar over their initials, which show if the image ever stops loading. */
function Avatar({ quote }: { quote: Quote }) {
  return (
    <span aria-hidden className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-site-preview text-site-chip text-site-muted ring-1 ring-site-hairline ring-inset">
      {initials(quote.name)}
      {/* eslint-disable-next-line @next/next/no-img-element -- a 36px avatar from X, not worth next/image's remote config */}
      <img
        src={quote.avatar}
        alt=""
        width={36}
        height={36}
        loading="lazy"
        decoding="async"
        onError={(event) => event.currentTarget.remove()}
        className="absolute inset-0 size-full object-cover"
      />
    </span>
  );
}

function QuoteCard({ quote, copy }: { quote: Quote; copy: boolean }) {
  return (
    <li>
      <figure className="flex flex-col gap-4 rounded-2xl bg-site-surface p-5 ring-1 ring-site-hairline">
        <figcaption className="flex items-center gap-3">
          <Avatar quote={quote} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex min-w-0 items-center gap-1">
              <span className="truncate text-site-body-medium text-site-ink">{quote.name}</span>
              {/* X's own blue, as on the post: it's their mark, not a Panelo colour. */}
              {quote.verified && <RiVerifiedBadgeFill role="img" aria-label="Verified on X" className="size-4 shrink-0 text-[#1d9bf0]" />}
            </span>
            <span className="truncate text-site-body text-site-faint">
              @{quote.handle}
              {quote.role && ` · ${quote.role}`}
            </span>
          </span>
          <a href={quote.url} target="_blank" rel="noreferrer" tabIndex={copy ? -1 : undefined} aria-label={`${quote.name}'s post on X`} className={cx("rounded-sm text-site-faint transition-colors duration-150 hover:text-site-ink", FOCUS)}>
            <RiTwitterXLine className="size-4" aria-hidden />
          </a>
        </figcaption>
        <blockquote cite={quote.url} className="text-site-body text-pretty text-site-ink">
          {quote.text}
        </blockquote>
      </figure>
    </li>
  );
}

/** The open slot that asks for the next post. */
function AddYours({ copy }: { copy: boolean }) {
  return (
    <li>
      <a
        tabIndex={copy ? -1 : undefined}
        href={POST_URL}
        target="_blank"
        rel="noreferrer"
        className={cx(
          "group flex flex-col items-center gap-3 rounded-2xl p-8 text-center ring-1 ring-site-hairline ring-inset transition-colors duration-150 [background-image:repeating-linear-gradient(135deg,transparent_0_6px,var(--color-site-hairline)_6px_7px)] hover:bg-site-preview",
          FOCUS,
        )}
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-site-surface text-site-ink shadow-site-raised ring-1 ring-site-hairline">
          <RiAddLine className="size-4 transition-transform duration-150 group-hover:rotate-90 motion-reduce:transition-none" aria-hidden />
        </span>
        <span className="text-site-body-medium text-site-ink">Your post goes here</span>
        <span className="text-site-body text-pretty text-site-muted">Tried Panelo? Post about it on X and we&apos;ll add it to the wall.</span>
      </a>
    </li>
  );
}

/** Seconds a card takes to pass, per column, so neighbours drift apart. */
const PACE = [5.5, 7, 6.2];

/** One endless column: its list twice, moved up by exactly one list (`wall-scroll` in globals.css). */
function Column({ quotes, pace, last }: { quotes: Quote[]; pace: number; last: boolean }) {
  return (
    <div className="wall-column min-w-0" style={{ animationDuration: `${quotes.length * pace}s` }}>
      {[false, true].map((copy) => (
        <ul key={String(copy)} aria-hidden={copy || undefined} className={cx("flex flex-col gap-4 pb-4", copy && "wall-copy")}>
          {quotes.map((quote) => (
            <QuoteCard key={quote.url} quote={quote} copy={copy} />
          ))}
          {last && <AddYours copy={copy} />}
        </ul>
      ))}
    </div>
  );
}

/** 3, 2 or 1 columns, dealt in JS so every quote stays on the wall at every width. */
function useColumnCount() {
  const [count, setCount] = useState(3);
  useEffect(() => {
    const lg = matchMedia("(min-width: 64rem)");
    const sm = matchMedia("(min-width: 40rem)");
    const update = () => setCount(lg.matches ? 3 : sm.matches ? 2 : 1);
    update();
    lg.addEventListener("change", update);
    sm.addEventListener("change", update);
    return () => {
      lg.removeEventListener("change", update);
      sm.removeEventListener("change", update);
    };
  }, []);
  return count;
}

export function WallOfLoveSection() {
  const count = useColumnCount();
  return (
    <section id="love" className={cx(CONTAINER, SECTION, "scroll-mt-14")}>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="max-w-[720px] text-site-heading text-balance sm:text-site-display-sm">
          <span className="text-site-ink">Loved since launch day.</span>{" "}
          <span className="text-site-muted">From the makers of snapcn and Ruixen&nbsp;UI.</span>
        </h2>
        <a href={POST_URL} target="_blank" rel="noreferrer" className={pill("secondary", "lg", "shrink-0")}>
          <RiTwitterXLine className="size-4" aria-hidden />
          Add your testimonial
        </a>
      </div>
      {/* Tabbing to a card scrolls the wall to it; leaving puts the wall back, or the loop would run out of cards. */}
      <div
        className="wall-of-love -mx-px mt-14 grid items-start gap-4 px-px"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.scrollTop = 0;
        }}
      >
        {Array.from({ length: count }, (_, column) => (
          <Column key={column} quotes={QUOTES.filter((_, i) => i % count === column)} pace={PACE[column]} last={column === count - 1} />
        ))}
      </div>
    </section>
  );
}
