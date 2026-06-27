import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  GradientBadge,
  Hexagon,
  ImagePlaceholder,
  Parallelogram,
  Slash,
  TwoToneHeading,
  type ShapeVariant,
} from './shapes'

const BODY = 'text-[14px] leading-relaxed text-muted-foreground'
const BLUE = 'var(--brand-blue)'

/** Fixed 1280×720 white canvas (scaled by <Stage>). */
function Root({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-white text-foreground">{children}</div>
  )
}

interface IconItem {
  icon: LucideIcon
  title: string
  text: string
}

// ---------------------------------------------------------------------------
// 1 · Our Business Service — vertical icon list + big stat
// ---------------------------------------------------------------------------

interface ServiceListSlideProps {
  heading: { first: string; second: string }
  intro: string
  stat: { value: string; label: string; note?: string }
  items: IconItem[]
}

export function ServiceListSlide({ heading, intro, stat, items }: ServiceListSlideProps) {
  return (
    <Root>
      {/* Left column */}
      <div className="absolute left-[8%] top-[6%] w-[470px]">
        <TwoToneHeading first={heading.first} second={heading.second} className="text-6xl" />
        <p className={`mt-6 ${BODY}`}>{intro}</p>
      </div>
      <div className="absolute left-[8%] top-[65%] w-[440px]">
        <div className="text-6xl font-extrabold" style={{ color: BLUE }}>
          {stat.value}
        </div>
        <div className="mt-3 text-2xl font-bold">{stat.label}</div>
        {stat.note && <p className={`mt-2 ${BODY}`}>{stat.note}</p>}
      </div>

      {/* Right panel */}
      <div className="absolute inset-y-0 right-0 w-[680px]">
        <div
          className="absolute inset-y-[40px] left-[120px] right-[40px] rounded-[70px] rounded-tr-[16px]"
          style={{ background: 'var(--grad-ghost)' }}
        />
        <div
          className="absolute right-[40px] top-[40px] h-[200px] w-[320px] rounded-tr-[16px]"
          style={{ background: 'var(--grad-blue)', clipPath: 'polygon(45% 0, 100% 0, 100% 100%)' }}
        />
        <div className="absolute inset-y-[70px] left-[150px] right-[70px] flex flex-col justify-around">
          {items.map((it, i) => (
            <div key={it.title} className="flex items-start gap-5">
              <Slash className="mt-1 h-9 w-3 shrink-0" />
              <GradientBadge
                icon={it.icon}
                size={48}
                variant={i % 2 === 0 ? 'gradientStrong' : 'gradient'}
              />
              <div>
                <p className="text-xl font-bold" style={{ color: BLUE }}>
                  {it.title}
                </p>
                <p className={`mt-1 ${BODY}`}>{it.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Root>
  )
}

// ---------------------------------------------------------------------------
// 2 · What We Do — left icon rows, right gradient + dark cards
// ---------------------------------------------------------------------------

interface WhatWeDoSlideProps {
  heading: { first: string; second: string }
  intro: string
  items: IconItem[]
  pill: string
  cards: { title: string; text: string }[]
}

export function WhatWeDoSlide({ heading, intro, items, pill, cards }: WhatWeDoSlideProps) {
  const cardVariants: ShapeVariant[] = ['gradient', 'dark', 'ghost']

  return (
    <Root>
      <div className="absolute left-[8%] top-[6%] w-[540px]">
        <TwoToneHeading first={heading.first} second={heading.second} inline className="text-6xl" />
        <p className={`mt-5 w-[470px] ${BODY}`}>{intro}</p>
        <div className="mt-14 space-y-10">
          {items.map((it) => (
            <div key={it.title} className="flex items-start gap-5">
              <GradientBadge icon={it.icon} size={58} />
              <div>
                <p className="text-2xl font-bold">{it.title}</p>
                <p className={`mt-1 w-[380px] ${BODY}`}>{it.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute right-[8%] top-[6%] w-[500px]">
        <div className="ml-auto w-[360px] rounded-full bg-muted px-8 py-5 text-center text-xl font-bold text-foreground/80">
          {pill}
        </div>
        <div className="mt-6 flex flex-col gap-6">
          {cards.map((card, i) => {
            const variant = cardVariants[i % cardVariants.length]
            const textClass =
              variant === 'ghost'
                ? 'text-base leading-relaxed text-muted-foreground'
                : 'text-base leading-relaxed text-white/90'
            return (
              <Parallelogram
                key={card.title}
                variant={variant}
                lean={-8}
                className="h-[156px] w-full"
                style={{ transformOrigin: 'left center' }}
              >
                <div className="flex w-full flex-col justify-center px-12">
                  <p className="text-3xl font-bold">{card.title}</p>
                  <p className={`mt-3 max-w-[380px] ${textClass}`}>{card.text}</p>
                </div>
              </Parallelogram>
            )
          })}
        </div>
      </div>
    </Root>
  )
}

// ---------------------------------------------------------------------------
// 3 · Our Business Experts — image rows with parallelogram badges
// ---------------------------------------------------------------------------

interface Person {
  icon: LucideIcon
  name: string
  text: string
  image?: string
  /** Tool + model brand icons for `avatarStyle="icon"` cards. */
  brandIcons?: ReactNode
}

interface ExpertsSlideProps {
  heading: { first: string; second: string }
  intro: string
  footer: IconItem
  people: Person[]
  /** `icon` = large parallelogram icon cards; `image` = photo placeholder + corner badge (default). */
  avatarStyle?: 'image' | 'icon'
}

export function ExpertsSlide({
  heading,
  intro,
  footer,
  people,
  avatarStyle = 'image',
}: ExpertsSlideProps) {
  const FooterIcon = footer.icon
  return (
    <Root>
      <div className="absolute left-[8%] top-[6%] w-[470px]">
        <TwoToneHeading first={heading.first} second={heading.second} className="text-6xl" />
        <p className={`mt-6 ${BODY}`}>{intro}</p>
      </div>
      <div className="absolute left-[8%] top-[65%] w-[440px]">
        <GradientBadge icon={FooterIcon} size={52} className="mb-5" />
        <p className="text-2xl font-bold" style={{ color: BLUE }}>
          {footer.title}
        </p>
        <p className={`mt-2 ${BODY}`}>{footer.text}</p>
      </div>

      <div className="absolute right-[8%] top-[6%] flex w-[44%] flex-col gap-[26px]">
        {people.map((p) => {
          const PersonIcon = p.icon
          return (
          <div key={p.name} className="flex items-center gap-10">
            <div className="relative h-[150px] w-[210px] shrink-0">
              {avatarStyle === 'icon' ? (
                <Parallelogram variant="gradientStrong" className="h-full w-full rounded-2xl">
                  <span className="grid h-full w-full place-items-center">
                    {p.brandIcons ?? <PersonIcon style={{ width: 56, height: 56 }} />}
                  </span>
                </Parallelogram>
              ) : (
                <>
                  <ImagePlaceholder shape="parallelogram" src={p.image} className="h-full w-full" />
                  <GradientBadge
                    icon={p.icon}
                    shape="parallelogram"
                    variant="gradientStrong"
                    size={46}
                    className="absolute -bottom-3 right-3 shadow-[var(--shadow-card)]"
                  />
                </>
              )}
            </div>
            <div className={avatarStyle === 'icon' ? 'w-[340px]' : 'w-[280px]'}>
              <p
                className={
                  avatarStyle === 'icon'
                    ? 'text-3xl font-bold tracking-tight'
                    : 'text-2xl font-bold'
                }
                style={{ color: BLUE }}
              >
                {p.name}
              </p>
              <p
                className={
                  avatarStyle === 'icon'
                    ? 'mt-3 text-2xl font-semibold leading-snug text-foreground'
                    : `mt-2 ${BODY}`
                }
              >
                {p.text}
              </p>
            </div>
          </div>
          )
        })}
      </div>
    </Root>
  )
}

// ---------------------------------------------------------------------------
// 4 · Pricing Table — hexagon cluster + price pills
// ---------------------------------------------------------------------------

interface PricingHex {
  icon: LucideIcon
  title: string
  text: string
  variant: ShapeVariant
}

interface PricingSlideProps {
  heading: { first: string; second: string }
  intro: string
  outro?: string
  hexes: PricingHex[]
  prices: { icon: LucideIcon; value: string }[]
}

function HexCard({ hex, num }: { hex: PricingHex; num: string }) {
  const Icon = hex.icon
  const numbered = hex.variant === 'ghost'
  return (
    <div className="relative flex h-full w-full flex-col justify-center px-9 text-center">
      <Icon className="mx-auto mb-3 h-7 w-7" style={hex.variant === 'ghost' ? { color: BLUE } : undefined} />
      <p className="text-base font-bold" style={hex.variant === 'ghost' ? { color: BLUE } : undefined}>
        {hex.title}
      </p>
      <p
        className={`mt-2 text-[12px] leading-snug ${hex.variant === 'ghost' ? 'text-muted-foreground' : 'text-white/85'}`}
      >
        {hex.text}
      </p>
      <span
        className={`absolute bottom-5 left-1/2 grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full text-xs font-bold ${
          numbered ? 'text-white' : 'bg-white text-foreground'
        }`}
        style={numbered ? { background: 'var(--grad-blue)' } : undefined}
      >
        {num}
      </span>
    </div>
  )
}

export function PricingSlide({ heading, intro, outro, hexes, prices }: PricingSlideProps) {
  return (
    <Root>
      {/* Left hexagon cluster */}
      <div className="absolute left-[40px] top-[20px] h-[680px] w-[600px]">
        {hexes[0] && (
          <Hexagon variant={hexes[0].variant} className="absolute left-[90px] top-[70px] h-[250px] w-[230px]">
            <HexCard hex={hexes[0]} num="01" />
          </Hexagon>
        )}
        {hexes[1] && (
          <Hexagon variant={hexes[1].variant} className="absolute left-[260px] top-[210px] h-[270px] w-[250px]">
            <HexCard hex={hexes[1]} num="02" />
          </Hexagon>
        )}
        {hexes[2] && (
          <Hexagon variant={hexes[2].variant} className="absolute left-[70px] top-[360px] h-[270px] w-[250px]">
            <HexCard hex={hexes[2]} num="03" />
          </Hexagon>
        )}
        <Hexagon variant="gradient" className="absolute left-[460px] top-[150px] h-[60px] w-[55px]" />
        <Hexagon variant="ghost" className="absolute left-[330px] top-[520px] h-[55px] w-[50px]" />
      </div>

      {/* Right pricing */}
      <div className="absolute right-[8%] top-[6%] w-[520px]">
        <TwoToneHeading first={heading.first} second={heading.second} inline className="text-6xl" />
        <p className={`mt-6 ${BODY}`}>{intro}</p>
        <div className="mt-9 grid grid-cols-2 gap-5">
          {prices.map((p) => (
            <div key={p.value} className="flex items-center gap-4 rounded-full bg-muted py-2.5 pl-2.5 pr-6">
              <Hexagon variant="gradient" className="h-12 w-11 shrink-0">
                <p.icon className="h-5 w-5" />
              </Hexagon>
              <span className="text-2xl font-extrabold" style={{ color: BLUE }}>
                {p.value}
              </span>
            </div>
          ))}
        </div>
        {outro && <p className={`mt-9 ${BODY}`}>{outro}</p>}
      </div>
    </Root>
  )
}
