'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import s from './Studio.module.css';

const STATUS = {
  saved: { label: 'Saved', icon: 'check' },
  unsaved: { label: 'Unsaved changes', icon: 'clock' },
  new: { label: 'Not saved yet', icon: 'info' },
};

const PLAN_LABEL = { free: 'Free', pro: 'Pro', enterprise: 'Enterprise' };

export default function TopBar({ palette, status, saving, canUndo, canRedo, canReset, user, onRename, onUndo, onRedo, onReset, onSave, onSignOut }) {
  const [name, setName] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const meta = STATUS[status];
  const initials = (user.name || user.email)
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const commitName = () => {
    if (name !== null && name.trim() && name.trim() !== palette.name) onRename(name.trim());
    setName(null);
  };

  return (
    <header className={s.topBar}>
      <div className={s.topLeft}>
        <Link href="/" className={s.brand} aria-label="Palette OS home">
          <Image src="/assets/palette-os-mark.png" alt="" width={20} height={20} />
          <span>Studio</span>
        </Link>
        <input
          className={s.nameInput}
          value={name ?? palette.name}
          maxLength={60}
          aria-label="Palette name"
          spellCheck={false}
          onChange={(e) => setName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
            if (e.key === 'Escape') {
              setName(null);
              e.currentTarget.blur();
            }
          }}
        />
        <span className={`${s.status} ${s[`status_${status}`]}`} role="status">
          {saving ? <span className="spinner" /> : <Icon name={meta.icon} size={12} strokeWidth={2.5} />}
          <span>{saving ? 'Saving…' : meta.label}</span>
        </span>
      </div>

      <div className={s.topActions}>
        <div className={s.iconGroup}>
          <button type="button" className={s.topIcon} onClick={onUndo} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl + Z)">
            <Icon name="undo" size={16} />
          </button>
          <button type="button" className={s.topIcon} onClick={onRedo} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl + Shift + Z)">
            <Icon name="redo" size={16} />
          </button>
          <button type="button" className={s.topIcon} onClick={onReset} disabled={!canReset} aria-label="Reset changes" title="Reset to the last saved version">
            <Icon name="reset" size={16} />
          </button>
        </div>
        <button type="button" className="btn btn-dark btn-sm" onClick={onSave} disabled={saving || status === 'saved'} title="Save (Ctrl + S)">
          <Icon name="bookmark" size={14} /> {status === 'saved' ? 'Saved' : 'Save'}
        </button>

        <div className={s.userWrap} ref={menuRef}>
          <button type="button" className={s.avatar} aria-label="Account menu" aria-expanded={menuOpen} aria-haspopup="menu" onClick={() => setMenuOpen((v) => !v)}>
            {initials}
          </button>
          {menuOpen && (
            <div className={s.userMenu} role="menu">
              <div className={s.userInfo}>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
                <span className={s.planBadge}>{PLAN_LABEL[user.plan] || 'Free'} plan</span>
              </div>
              <Link href="/" role="menuitem" className={s.menuItem} onClick={() => setMenuOpen(false)}>
                <Icon name="home" size={15} /> Back to site
              </Link>
              <button type="button" role="menuitem" className={s.menuItem} onClick={onSignOut}>
                <Icon name="logout" size={15} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
