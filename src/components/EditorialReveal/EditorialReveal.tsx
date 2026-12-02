'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { imageRatio } from '@/lib/imageRatios';
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo, type Variants } from 'framer-motion';
import { useLenis } from 'lenis/react';
import type { InfoCardItem } from '@/lib/content';
import { RevealContext } from './useReveal';
import styles from './EditorialReveal.module.scss';

type Props = { children: React.ReactNode };

export function EditorialRevealProvider({ children }: Props) {
  const [current, setCurrent] = useState<InfoCardItem | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const open = useCallback((item: InfoCardItem) => {
    triggerRef.current = (document.activeElement as HTMLElement) ?? null;
    setCurrent(item);
  }, []);

  const close = useCallback(() => {
    setCurrent(null);
    requestAnimationFrame(() => {
      // preventScroll: focusing a card inside the pinned track must not let
      // the browser scroll the clipped track or page to it.
      triggerRef.current?.focus?.({ preventScroll: true, focusVisible: false } as FocusOptions);
      triggerRef.current = null;
    });
  }, []);

  return (
    <RevealContext.Provider value={{ current, open, close }}>
      {children}
      <RevealPanel current={current} onClose={close} />
    </RevealContext.Provider>
  );
}

function RevealPanel({
  current,
  onClose,
}: {
  current: InfoCardItem | null;
  onClose: () => void;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const panelRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const isSheet = useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia('(max-width: 767px)');
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia('(max-width: 767px)').matches,
    () => false,
  );

  // Esc-to-close + focus trap.
  useEffect(() => {
    if (!current) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const root = panelRef.current;
      if (!root) return;
      const focusables = root.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [current, onClose]);

  // Scroll lock. Prefer Lenis stop/start; fall back to a position-fixed body
  // lock so iOS Safari doesn't snap the page back to the top when overflow
  // toggles. We capture the current scroll Y, pin the body, then restore Y
  // on close.
  useEffect(() => {
    if (!current) return;

    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY || window.pageYOffset || 0;

    const prev = {
      htmlOverflow: html.style.overflow,
      htmlBgImage: html.style.backgroundImage,
      bodyHeight: body.style.height,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
      bodyTouch: body.style.touchAction,
    };

    if (lenis) {
      try { lenis.stop(); } catch {}
    }

    html.style.overflow = 'hidden';
    // On phones <html> carries the hero portrait as an overscroll backdrop.
    // With body pinned, that backdrop would show through behind the panel
    // (the hero flashing up). Hide it, and let body keep its full height so
    // its own background — and the page the visitor was on — stays behind.
    html.style.backgroundImage = 'none';
    body.style.height = 'auto';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.touchAction = 'none';

    return () => {
      html.style.overflow = prev.htmlOverflow;
      html.style.backgroundImage = prev.htmlBgImage;
      body.style.height = prev.bodyHeight;
      body.style.overflow = prev.bodyOverflow;
      body.style.position = prev.bodyPosition;
      body.style.top = prev.bodyTop;
      body.style.left = prev.bodyLeft;
      body.style.right = prev.bodyRight;
      body.style.width = prev.bodyWidth;
      body.style.touchAction = prev.bodyTouch;

      // Restore scroll position before resuming Lenis so its internal
      // tracker reads the correct Y on the next frame.
      window.scrollTo(0, scrollY);

      if (lenis) {
        try { lenis.start(); } catch {}
      }
    };
  }, [current, lenis]);

  // Move focus into the panel on open.
  useEffect(() => {
    if (!current) return;
    requestAnimationFrame(() => {
      const closeBtn = panelRef.current?.querySelector<HTMLButtonElement>('[data-close]');
      closeBtn?.focus();
    });
  }, [current]);

  if (!mounted) return null;

  const ease = [0.16, 1, 0.3, 1] as const;
  const panelTransition = reduced ? { duration: 0.12 } : { duration: 0.7, ease };

  // Desktop sweeps in from the left; mobile rises as a bottom sheet.
  const enterX = reduced || isSheet ? 0 : '-100%';
  const enterY = reduced || !isSheet ? 0 : '100%';

  // Panel content arrives in reading order once the panel is mostly in.
  const body: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduced ? 0 : 0.06, delayChildren: reduced ? 0 : 0.22 } },
  };
  const item: Variants = reduced
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.12 } } }
    : {
        hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
        show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease } },
      };

  // Bottom sheet: drag down past a threshold (or flick) to dismiss.
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) onClose();
  };

  return createPortal(
    <AnimatePresence>
      {current ? (
        <motion.div
          className={styles.layer}
          aria-hidden={false}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.12 : 0.45 }}
        >
          <button
            type="button"
            aria-label="Close"
            className={styles.backdrop}
            onClick={onClose}
            tabIndex={-1}
          />

          {/* Desktop: the item's photo covers the whole area beside the panel,
              wiping in behind the panel's sweep. pointer-events: none, so a
              click there still closes.
              Mobile shows it inside the sheet instead (below). */}
          {current.image && !isSheet ? (
            <motion.div
              key={current.image}
              className={styles.stage}
              aria-hidden="true"
              initial={reduced ? { opacity: 0 } : { clipPath: 'inset(0% 100% 0% 0%)' }}
              animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' }}
              exit={{ opacity: 0 }}
              transition={reduced ? { duration: 0.12 } : { duration: 1.05, ease, delay: 0.12 }}
            >
              <div className={styles.stageInner}>
                <Image
                  src={current.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) calc(100vw - 540px), 100vw"
                  className={styles.stageImg}
                />
              </div>
            </motion.div>
          ) : null}

          <motion.aside
            ref={panelRef}
            className={styles.panel}
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
            initial={{ x: enterX, y: enterY }}
            animate={{ x: 0, y: 0 }}
            exit={{ x: enterX, y: enterY }}
            transition={panelTransition}
            drag={isSheet && !reduced ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            dragSnapToOrigin
            // Only the handle + header start a drag, so the sheet's own
            // content keeps scrolling normally.
            dragControls={dragControls}
            dragListener={false}
            onDragEnd={onDragEnd}
          >
            {isSheet ? <span className={styles.handle} aria-hidden="true" /> : null}
            <header
              className={styles.header}
              onPointerDown={isSheet ? (e) => dragControls.start(e) : undefined}
              style={isSheet ? { touchAction: 'none' } : undefined}
            >
              {current.category ? (
                <span className={styles.eyebrow}>{current.category}</span>
              ) : null}
              <button
                type="button"
                onClick={onClose}
                className={styles.close}
                aria-label="Close panel"
                data-close
              >
                <span aria-hidden="true">×</span>
              </button>
            </header>

            <motion.div className={styles.body} variants={body} initial="hidden" animate="show">
              {/* Mobile: the whole image, in its own shape, at the top of the sheet. */}
              {isSheet && current.image ? (
                <motion.div
                  className={styles.sheetImage}
                  variants={item}
                  style={{ aspectRatio: Math.min(Math.max(imageRatio(current.image), 0.8), 2.2) }}
                  aria-hidden="true"
                >
                  <Image src={current.image} alt="" fill sizes="100vw" className={styles.stageImg} />
                </motion.div>
              ) : null}
              <motion.h2 className={styles.title} variants={item}>{current.title}</motion.h2>
              <motion.p className={styles.description} variants={item}>{current.description}</motion.p>

              {(current.role || current.theme || current.status || current.year) && (
                <motion.dl className={styles.meta} variants={item}>
                  {current.role && (
                    <div className={styles.metaRow}>
                      <dt>Role</dt><dd>{current.role}</dd>
                    </div>
                  )}
                  {current.theme && (
                    <div className={styles.metaRow}>
                      <dt>Theme</dt><dd>{current.theme}</dd>
                    </div>
                  )}
                  {current.status && (
                    <div className={styles.metaRow}>
                      <dt>Status</dt><dd>{current.status}</dd>
                    </div>
                  )}
                  {current.year && (
                    <div className={styles.metaRow}>
                      <dt>Year</dt><dd>{current.year}</dd>
                    </div>
                  )}
                </motion.dl>
              )}

              {current.href && current.href !== '#' && (
                <motion.a
                  variants={item}
                  className={styles.link}
                  href={current.href}
                  target={/^https?:\/\//.test(current.href) ? '_blank' : undefined}
                  rel={/^https?:\/\//.test(current.href) ? 'noopener noreferrer' : undefined}
                >
                  <span>Visit</span>
                  <span aria-hidden="true">→</span>
                </motion.a>
              )}
            </motion.div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
