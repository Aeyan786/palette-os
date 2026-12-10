import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import { COMPARE, FAQ, PLANS, TILES } from './planData';
import s from './Plan.module.css';

export function PlanTiers() {
  return (
    <section className={s.section} id="tiers" aria-label="Plans">
      <div className="wrap">
        <ul className={s.tiers}>
          {PLANS.map((plan) => (
            <li key={plan.id} className={`${s.tier} ${plan.featured ? s.featured : ''}`}>
              {plan.featured && (
                <div className={s.tierArt}>
                  <Image src="/assets/pricing_pro.jpg" alt="" fill sizes="(max-width: 900px) 100vw, 420px" className={s.tierImg} />
                  <span className={s.popular}>Most popular</span>
                </div>
              )}
              <div className={s.tierBody}>
                <h2 className={s.tierName}>{plan.name}</h2>
                <p className={s.tierTagline}>{plan.tagline}</p>
                <p className={s.price}>
                  {plan.price}
                  <span>{plan.period}</span>
                </p>
                <Link className={`btn btn-lg ${plan.featured ? 'btn-coral' : 'btn-dark'} ${s.tierCta}`} href={plan.href}>
                  {plan.cta}
                </Link>
                <ul className={s.perks}>
                  {plan.perks.map((perk) => (
                    <li key={perk}>
                      <Icon name="check" size={14} strokeWidth={2.8} />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <div className={s.tilesHead}>
          <h2 className={s.h2}>
            In <em className="accent">every</em> plan
          </h2>
        </div>
        <ul className={s.tiles}>
          {TILES.map((t) => (
            <li key={t.src} className={s.tile}>
              <div className={s.tileImage}>
                <Image src={t.src} alt={t.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 320px" className={s.tileImg} />
              </div>
              <p className={s.caption}>{t.caption}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Cell({ value }) {
  if (value === true)
    return (
      <span className={s.yes}>
        <Icon name="check" size={15} strokeWidth={3} />
        <span className="sr-only">Included</span>
      </span>
    );
  if (value === false)
    return (
      <span className={s.no}>
        <Icon name="minus" size={15} />
        <span className="sr-only">Not included</span>
      </span>
    );
  return <span className={s.limit}>{value}</span>;
}

export function PlanCompare() {
  return (
    <section className={`${s.section} ${s.surface}`} id="compare" aria-labelledby="compare-title">
      <div className="wrap">
        <div className="section-badge-header center">
          <span className="mini-pill-badge">Compare</span>
          <h2 id="compare-title" className="display section-title">
            Every feature, <em className="accent">side by side.</em>
          </h2>
        </div>
        <div className={s.tableWrap} tabIndex={0} role="region" aria-labelledby="compare-title">
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {PLANS.map((p) => (
                  <th key={p.id} scope="col" className={p.featured ? s.colFeatured : undefined}>
                    {p.name}
                    <span>{p.price === '$0' ? 'Free' : `${p.price}/mo`}</span>
                  </th>
                ))}
              </tr>
            </thead>
            {COMPARE.map((group) => (
              <tbody key={group.group}>
                <tr className={s.groupRow}>
                  <th scope="colgroup" colSpan={PLANS.length + 1}>
                    {group.group}
                  </th>
                </tr>
                {group.rows.map(([feature, ...values]) => (
                  <tr key={feature}>
                    <th scope="row">{feature}</th>
                    {values.map((v, i) => (
                      <td key={PLANS[i].id} className={PLANS[i].featured ? s.colFeatured : undefined}>
                        <Cell value={v} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </section>
  );
}

export function PlanFaq() {
  return (
    <section className={`${s.section} ${s.faqSection}`} id="faq" aria-labelledby="faq-title">
      <div className={`wrap ${s.faqWrap}`}>
        <div className={s.faqIntro}>
          <span className="mini-pill-badge">FAQ</span>
          <h2 id="faq-title" className="display section-title">
            Questions, <em className="accent">answered.</em>
          </h2>
          <p className={s.faqSub}>Still deciding? Everything on Templates, Colors and Fonts works without an account.</p>
          <div className={s.faqActions}>
            <Link className="btn btn-dark" href="/colors">
              Try the playground <Icon name="arrowRight" size={14} />
            </Link>
            <Link className="btn btn-light" href="/templates">
              Browse templates
            </Link>
          </div>
        </div>
        <div className={s.faqList}>
          {FAQ.map((item, i) => (
            <details key={item.q} className={s.faqItem} name="plan-faq" open={i === 0}>
              <summary>
                {item.q}
                <span className={s.faqIcon} aria-hidden="true">
                  <Icon name="plus" size={16} />
                </span>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
