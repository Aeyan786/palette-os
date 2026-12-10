import s from './Studio.module.css';

export default function StudioLoading({ label = 'Opening the Studio…' }) {
  return (
    <div className={s.loading} role="status">
      <span className="spinner" />
      {label}
    </div>
  );
}
