// Observateur partagé : un seul IntersectionObserver pour tous les éléments
// animés de la page. Chaque élément est observé une seule fois.

type Callback = () => void;

const callbacks = new WeakMap<Element, Callback>();
let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        callbacks.get(entry.target)?.();
        stopWatching(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.15 },
  );
  return observer;
}

/** Appelle `onVisible` la première fois que l'élément entre à l'écran. */
export function whenInView(el: Element, onVisible: Callback): void {
  if (typeof IntersectionObserver === 'undefined') {
    onVisible();
    return;
  }
  callbacks.set(el, onVisible);
  getObserver().observe(el);
}

export function stopWatching(el: Element): void {
  callbacks.delete(el);
  observer?.unobserve(el);
}

/** Vrai si le visiteur a demandé moins d'animations, ou si le back-office les a coupées. */
export function prefersReducedMotion(): boolean {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('no-motion')) return true;
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
