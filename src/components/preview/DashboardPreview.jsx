import Icon from '@/components/ui/Icon';
import { BarList, LineChart, Meter, SegmentedBar, Sparkline } from './charts';
import { INITIAL_INVOICES, RANGES, TEAM, dashboardData } from './data';
import kit from './kit.module.css';
import s from './DashboardPreview.module.css';

const STATUS = {
  paid: { label: 'Paid', className: kit.badgeSuccess },
  pending: { label: 'Pending', className: kit.badgeWarning },
  overdue: { label: 'Overdue', className: kit.badgeDanger },
  draft: { label: 'Draft', className: kit.badgeNeutral },
};

const NAV = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'reports', label: 'Reports', icon: 'chart' },
  { id: 'invoices', label: 'Invoices', icon: 'file', count: true },
  { id: 'team', label: 'Team', icon: 'users' },
];

const RANGE = '30d';
const SELECTED = 'INV-2046';
const data = dashboardData(RANGE);
const overdue = INITIAL_INVOICES.filter((i) => i.status === 'overdue').length;

const money = (v) => `$${v.toLocaleString('en-US')}`;
const moneyK = (v) => `$${(v / 1000).toFixed(1)}K`;

/**
 * Static analytics-console mockup drawn from the palette variables. It is a picture of
 * an interface: `inert` keeps every control out of reach, the surrounding frame scrolls.
 * `tokens` (from deriveTokens) gives solid hex values where text color must be computed.
 */
export default function DashboardPreview({ tokens }) {
  const parts = data.mix.map((m, i) => {
    const color = ['var(--primary)', 'var(--secondary)', 'var(--accent)', 'var(--muted-foreground)'][i];
    const solid = [tokens.solid.primary, tokens.solid.secondary, tokens.solid.accent, tokens.mutedForeground][i];
    return { ...m, color, solid };
  });

  return (
    <div className={s.dash} inert>
      {/* ---------- Sidebar ---------- */}
      <aside className={s.sidebar}>
        <div className={s.brand}>
          <span className={s.logo}>
            <Icon name="layers" size={14} />
          </span>
          Fieldwork
        </div>
        <div className={s.searchWrap}>
          <Icon name="search" size={14} className={s.searchIcon} />
          <span className={`${kit.input} ${s.search}`}>Search…</span>
        </div>
        <nav className={s.nav}>
          {NAV.map((item, i) => (
            <span key={item.id} className={s.navItem} aria-current={i === 0 ? 'page' : undefined}>
              <Icon name={item.icon} size={15} />
              <span>{item.label}</span>
              {item.count && overdue > 0 && <span className={kit.badgeAccent}>{overdue}</span>}
            </span>
          ))}
        </nav>
        <div className={s.trial}>
          <div className={s.trialHead}>
            <strong>Studio trial</strong>
            <span className={kit.muted}>9 days left</span>
          </div>
          <div className={s.trialTrack}>
            <span style={{ width: '64%' }} />
          </div>
          <span className={kit.btnPrimary} style={{ width: '100%' }}>
            Upgrade plan
          </span>
        </div>
      </aside>

      {/* ---------- Main ---------- */}
      <div className={s.main}>
        <header className={s.header}>
          <div>
            <h3 className={s.title}>Good morning, Maya</h3>
            <p className={kit.muted}>Here’s how the studio is doing.</p>
          </div>
          <div className={s.headerActions}>
            <span className={s.iconBtn}>
              <Icon name="bell" size={16} />
              <span className={s.dot} />
            </span>
            <span className={kit.avatar} style={{ background: 'var(--secondary)', color: 'var(--on-secondary)' }}>
              MK
            </span>
          </div>
        </header>

        <div className={s.filters}>
          <div className={kit.segmented}>
            {RANGES.map((r) => (
              <span key={r.id} className={kit.segment} data-on={r.id === RANGE || undefined}>
                {r.label}
              </span>
            ))}
          </div>
          <span className={`${kit.muted} ${s.filterNote}`}>vs {data.range.prev}</span>
          <div className={s.filterActions}>
            <span className={kit.btnOutline}>
              <Icon name="download" size={14} /> Export CSV
            </span>
            <span className={kit.btnPrimary}>
              <Icon name="plus" size={14} /> New invoice
            </span>
          </div>
        </div>

        <div className={s.kpis}>
          {data.kpis.map((k) => {
            const positive = k.delta >= 0 === k.upIsGood;
            return (
              <div key={k.label} className={`${kit.card} ${s.kpi}`}>
                <div className={s.kpiLabel}>
                  {k.label}
                  {k.status === 'warning' && (
                    <span className={kit.badgeWarning}>
                      <Icon name="alert" size={11} /> Needs review
                    </span>
                  )}
                </div>
                <div className={s.kpiRow}>
                  <span className={s.kpiValue}>{k.value}</span>
                  <Sparkline values={k.spark} />
                </div>
                <div className={s.kpiDelta}>
                  <span className={positive ? kit.badgeSuccess : kit.badgeDanger}>
                    {k.delta >= 0 ? '↑' : '↓'} {Math.abs(k.delta).toFixed(1)}%
                  </span>
                  <span className={s.vs}>vs {data.range.prev}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className={s.charts}>
          <section className={`${kit.card} ${s.panel} ${s.revenue}`}>
            <div className={s.panelHead}>
              <div>
                <h4>Revenue</h4>
                <p className={kit.muted}>Daily billed revenue</p>
              </div>
            </div>
            <LineChart
              labels={data.labels}
              series={[
                { name: 'This period', color: 'var(--primary)', values: data.current },
                { name: 'Previous period', color: 'var(--secondary)', values: data.previous },
              ]}
            />
          </section>

          <section className={`${kit.card} ${s.panel}`}>
            <div className={s.panelHead}>
              <div>
                <h4>Top clients</h4>
                <p className={kit.muted}>Billed this period</p>
              </div>
            </div>
            <BarList items={data.clients} color="var(--primary)" format={moneyK} />
            <hr className={kit.divider} style={{ margin: '16px 0 12px' }} />
            <h5 className={s.subhead}>Revenue mix</h5>
            <SegmentedBar parts={parts} />
          </section>
        </div>

        <div className={s.lower}>
          <section className={`${kit.card} ${s.panel} ${s.tablePanel}`}>
            <div className={s.panelHead}>
              <div>
                <h4>Recent invoices</h4>
                <p className={kit.muted}>1 selected</p>
              </div>
            </div>
            <div className={s.tableScroll}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th scope="col" />
                    <th scope="col">Client</th>
                    <th scope="col">Project</th>
                    <th scope="col" className={s.num}>
                      Amount
                    </th>
                    <th scope="col">Due</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {INITIAL_INVOICES.map((inv) => {
                    const isSel = inv.id === SELECTED;
                    return (
                      <tr key={inv.id} className={isSel ? s.selectedRow : undefined}>
                        <td>
                          <span className={kit.checkbox} data-on={isSel || undefined}>
                            {isSel && <Icon name="check" size={11} strokeWidth={3} />}
                          </span>
                        </td>
                        <td>
                          <span className={s.clientCell}>
                            <span className={kit.avatar} style={{ background: 'var(--muted)', color: 'var(--foreground)', width: 26, height: 26 }}>
                              {inv.initials}
                            </span>
                            <span>
                              <strong>{inv.client}</strong>
                              <span className={`${kit.muted} ${s.invId}`}>{inv.id}</span>
                            </span>
                          </span>
                        </td>
                        <td className={kit.muted}>{inv.project}</td>
                        <td className={s.num}>{money(inv.amount)}</td>
                        <td className={kit.muted}>{inv.due}</td>
                        <td>
                          <span className={STATUS[inv.status].className}>{STATUS[inv.status].label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <div className={s.side}>
            <section className={`${kit.card} ${s.panel}`}>
              <div className={s.panelHead}>
                <h4>Quick invoice</h4>
              </div>
              <span className={kit.label}>Client</span>
              <span className={`${kit.input} ${s.fakeField}`}>
                Northpoint Coffee <Icon name="chevronDown" size={14} />
              </span>
              <span className={kit.label} style={{ marginTop: 10 }}>
                Amount
              </span>
              <span className={`${kit.input} ${s.fakeField} ${s.placeholder}`}>$2,400</span>
              <div className={s.toggleRow}>
                <span>
                  <strong>Email reminder</strong>
                  <span className={kit.muted}>3 days before due</span>
                </span>
                <span className={kit.toggle} data-on />
              </div>
              <span className={kit.btnPrimary} style={{ width: '100%', marginTop: 12 }}>
                Create invoice
              </span>
            </section>

            <section className={`${kit.card} ${s.panel}`}>
              <div className={s.panelHead}>
                <h4>Team capacity</h4>
              </div>
              {TEAM.map((t) => (
                <Meter key={t.name} label={t.name} value={t.value} detail={t.detail} />
              ))}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
