import Icon from '@/components/ui/Icon';
import kit from './kit.module.css';
import s from './WebsitePreview.module.css';

const NAV = ['Product', 'Pricing', 'Customers', 'Changelog'];

const PLANS = [
  { name: 'Solo', monthly: 12, desc: 'For freelancers with a handful of clients.', perks: ['3 client portals', 'Shared timelines', 'Email support'] },
  { name: 'Studio', monthly: 39, desc: 'For growing teams running many projects.', perks: ['Unlimited portals', 'Approvals & sign-off', 'Invoices & retainers', 'Priority support'], featured: true },
  { name: 'Agency', monthly: 99, desc: 'For multi-team agencies and networks.', perks: ['Everything in Studio', 'SSO & audit log', 'Custom domains'] },
];

const FEATURES = [
  { icon: 'calendar', tone: 'primary', title: 'Timelines clients can read', text: 'One shared view of milestones, files and approvals — no more “where are we?” emails.' },
  { icon: 'message', tone: 'secondary', title: 'Feedback in context', text: 'Clients comment right on the work. Threads resolve themselves when you ship the fix.' },
  { icon: 'card', tone: 'accent', title: 'Get paid on time', text: 'Invoices go out with the deliverable and remind politely until they’re settled.' },
];

const TASKS = [
  { id: 1, label: 'Moodboard approved', done: true },
  { id: 2, label: 'Homepage wireframes', done: true },
  { id: 3, label: 'Visual design round 1', done: false },
  { id: 4, label: 'Client review call', done: false },
];

const PLAN = 'Studio';
const done = TASKS.filter((t) => t.done).length;

/**
 * Static marketing-site mockup drawn from the palette variables. It is a picture of an
 * interface: `inert` keeps every control out of reach, the surrounding frame scrolls.
 */
export default function WebsitePreview() {
  return (
    <div className={s.site} inert>
      <div className={s.announce}>
        <span className={kit.badgeAccent}>New</span>
        Fieldwork 3.0 adds shared timelines
        <span className={kit.btnLink}>
          Read more <Icon name="arrowRight" size={12} />
        </span>
      </div>

      <nav className={s.nav} aria-label="Preview site">
        <div className={s.logo}>
          <span className={s.logoMark}>
            <Icon name="layers" size={14} />
          </span>
          Fieldwork
        </div>
        <div className={s.navLinks}>
          {NAV.map((item, i) => (
            <span key={item} className={s.navLink} aria-current={i === 0 ? 'page' : undefined}>
              {item}
            </span>
          ))}
        </div>
        <div className={s.navActions}>
          <span className={kit.btnGhost}>Sign in</span>
          <span className={kit.btnPrimary}>Start free trial</span>
        </div>
      </nav>

      <header className={s.hero}>
        <div className={s.heroCopy}>
          <span className={kit.badgePrimary}>For studios of 2–50 people</span>
          <h1 className={s.h1}>
            Client work, <span className={s.marker}>without</span> the chaos.
          </h1>
          <p className={s.lead}>Fieldwork gives every client a calm, branded portal for timelines, feedback and invoices — so your team can get back to the work.</p>
          <div className={s.signup}>
            <span className={`${kit.input} ${s.fakeInput}`}>you@studio.com</span>
            <span className={kit.btnPrimary}>Get started</span>
          </div>
          <p className={`${kit.muted} ${s.fine}`}>Free for 14 days · No card required</p>
        </div>

        <div className={`${kit.card} ${s.mock}`}>
          <div className={s.mockHead}>
            <div>
              <span className={kit.muted}>Northpoint Coffee</span>
              <strong>Spring menu refresh</strong>
            </div>
            <span className={kit.badgeSuccess}>On track</span>
          </div>
          <div className={s.progressMeta}>
            <span>
              {done} of {TASKS.length} milestones
            </span>
            <span>{Math.round((done / TASKS.length) * 100)}%</span>
          </div>
          <div className={s.progress}>
            <span style={{ width: `${(done / TASKS.length) * 100}%` }} />
          </div>
          <ul className={s.tasks}>
            {TASKS.map((t) => (
              <li key={t.id}>
                <span className={kit.checkbox} data-on={t.done || undefined}>
                  {t.done && <Icon name="check" size={11} strokeWidth={3} />}
                </span>
                <span className={t.done ? s.taskDone : undefined}>{t.label}</span>
              </li>
            ))}
          </ul>
          <div className={s.comment}>
            <span className={kit.avatar} style={{ background: 'var(--secondary)', color: 'var(--on-secondary)' }}>
              JR
            </span>
            <div>
              <strong>Jess R.</strong> <span className={kit.muted}>· 2m</span>
              <p>Love the warmer palette — can we try the logo a touch larger?</p>
            </div>
          </div>
        </div>
      </header>

      <div className={s.logos}>
        <span className={kit.muted}>Trusted by 2,400 independent studios</span>
        <div className={s.logoRow}>
          {['Northpoint', 'Atelier Nine', 'Halcyon', 'Brightwell', 'Oddform'].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>

      <section className={s.section}>
        <h2 className={s.h2}>Everything a client relationship needs</h2>
        <p className={`${kit.muted} ${s.sectionLead}`}>Three tools, one calm place.</p>
        <div className={s.features}>
          {FEATURES.map((f) => (
            <article key={f.title} className={`${kit.card} ${s.feature}`}>
              <span className={`${kit.iconTile} ${s[`tile_${f.tone}`]}`}>
                <Icon name={f.icon} size={18} />
              </span>
              <h3>{f.title}</h3>
              <p className={kit.muted}>{f.text}</p>
              <span className={kit.btnLink}>
                Learn more <Icon name="arrowRight" size={12} />
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className={`${s.section} ${s.pricingSection}`}>
        <h2 className={s.h2}>Simple pricing</h2>
        <div className={kit.segmented}>
          <span className={kit.segment} data-on>
            Monthly
          </span>
          <span className={kit.segment}>
            Yearly <span className={kit.badgeAccent}>−20%</span>
          </span>
        </div>
        <div className={s.plans}>
          {PLANS.map((p) => (
            <article key={p.name} className={`${kit.card} ${s.plan} ${PLAN === p.name ? s.planFeatured : ''}`}>
              <div className={s.planHead}>
                <h3>{p.name}</h3>
                {p.featured && <span className={kit.badgeAccent}>Most popular</span>}
              </div>
              <div className={s.price}>
                ${p.monthly}
                <span className={kit.muted}>/mo</span>
              </div>
              <p className={kit.muted}>{p.desc}</p>
              <ul className={s.perks}>
                {p.perks.map((perk) => (
                  <li key={perk}>
                    <Icon name="check" size={14} strokeWidth={2.5} className={s.perkIcon} />
                    {perk}
                  </li>
                ))}
              </ul>
              <span className={PLAN === p.name ? kit.btnPrimary : kit.btnOutline} style={{ width: '100%' }}>
                {PLAN === p.name ? 'Start free trial' : `Choose ${p.name}`}
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className={s.quote}>
        <span className={s.quoteMark} aria-hidden="true">
          “
        </span>
        <blockquote>Our clients stopped asking for status updates in the first week. That alone paid for Fieldwork.</blockquote>
        <div className={s.quoteBy}>
          <span className={kit.avatar} style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
            AL
          </span>
          <span>
            <strong>Ana Lindqvist</strong>
            <span className={kit.muted}>Founder, Atelier Nine</span>
          </span>
        </div>
      </section>

      <section className={s.cta}>
        <div>
          <h2>Give your clients a better Monday.</h2>
          <p>Set up your first portal in under ten minutes.</p>
        </div>
        <span className={s.ctaButton}>
          Start free trial <Icon name="arrowRight" size={14} />
        </span>
      </section>

      <footer className={s.footer}>
        <div className={s.logo}>
          <span className={s.logoMark}>
            <Icon name="layers" size={14} />
          </span>
          Fieldwork
        </div>
        <div className={s.footerCols}>
          {[
            ['Product', ['Portals', 'Timelines', 'Invoices']],
            ['Company', ['About', 'Careers', 'Press']],
            ['Support', ['Help center', 'Status', 'Contact']],
          ].map(([head, links]) => (
            <div key={head}>
              <strong>{head}</strong>
              {links.map((l) => (
                <span key={l} className={s.footerLink}>
                  {l}
                </span>
              ))}
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
}
