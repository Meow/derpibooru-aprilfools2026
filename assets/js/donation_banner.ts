const STORAGE_KEY = 'db_donation_banner_dismissed_v1';
const SCROLL_THRESHOLD = 300;
const EASE_IN_OUT = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';

const CHARGE_STEPS: [number, string][] = [
  [800, 'Connecting to payment processor...'],
  [1200, 'Verifying card details...'],
  [1000, 'Contacting your bank...'],
  [1400, 'Authorizing transaction...'],
  [1800, 'Charging $500.00 to card ending in 4242...'],
  [600, 'Notifying CEO...'],
];

function buildBanner(): HTMLElement {
  const banner = document.createElement('div');
  banner.id = 'donation-banner';
  banner.className = 'donation-banner';

  banner.innerHTML = `
    <div class="donation-banner__inner">
      <div class="donation-banner__portrait" aria-hidden="true">
        <span class="donation-banner__portrait-emoji">🛥️</span>
      </div>

      <div class="donation-banner__content">
        <p class="donation-banner__eyebrow">A personal appeal from</p>
        <p class="donation-banner__from">DB Entertainment CEO</p>

        <p class="donation-banner__quote">
          "I have dedicated my entire life to this website. In that time, I have bought four yachts.
          A fifth would mean the world to me. To be honest, three of the existing yachts are
          barely even medium-sized. Please — if Derpibooru has ever brought you value, consider
          helping me achieve my dream. I deserve this."
        </p>

        <p class="donation-banner__subtext">
          If everyone reading this donated just <strong>$3</strong>, the Fifth Yacht Fund would be
          fully endowed in approximately 11 minutes. We are a <em>non-profit</em>.*
        </p>

        <div class="donation-banner__amounts" id="donation-banner-amounts">
          <button class="donation-banner__amount">$3</button>
          <button class="donation-banner__amount">$10</button>
          <button class="donation-banner__amount">$25</button>
          <button class="donation-banner__amount donation-banner__amount--featured">$500 🛥️</button>
          <button class="donation-banner__amount">Other</button>
        </div>

        <button class="donation-banner__donate-btn" id="donation-banner-donate">
          Donate to the Fifth Yacht Fund
        </button>

        <div class="donation-banner__charging" id="donation-banner-charging" hidden>
          <div class="donation-banner__charging-bar">
            <div class="donation-banner__charging-fill" id="donation-charging-fill"></div>
          </div>
          <p class="donation-banner__charging-status" id="donation-charging-status">Initialising...</p>
        </div>

        <p class="donation-banner__fine-print">
          * "Non-profit" refers to the yacht, which is purely recreational and generates no income.
          All other operations of DB Entertainment remain extremely profitable. Not tax-deductible.
          Yacht to be named <em>GDPR Compliance II</em>.
        </p>

        <button class="donation-banner__dismiss" id="donation-banner-dismiss">
          No thanks. I am comfortable knowing the CEO only has 4 yachts.
        </button>
      </div>
    </div>
  `;

  return banner;
}

function runFakeCharge(banner: HTMLElement, onComplete: () => void): void {
  const amountsEl = banner.querySelector<HTMLElement>('#donation-banner-amounts')!;
  const donateBtn = banner.querySelector<HTMLElement>('#donation-banner-donate')!;
  const dismissBtn = banner.querySelector<HTMLElement>('#donation-banner-dismiss')!;
  const chargingEl = banner.querySelector<HTMLElement>('#donation-banner-charging')!;
  const statusEl = banner.querySelector<HTMLElement>('#donation-charging-status')!;
  const fillEl = banner.querySelector<HTMLElement>('#donation-charging-fill')!;

  amountsEl.hidden = true;
  donateBtn.hidden = true;
  dismissBtn.hidden = true;
  chargingEl.hidden = false;

  const totalTime = CHARGE_STEPS.reduce((s, [ms]) => s + ms, 0);
  let elapsed = 0;

  CHARGE_STEPS.reduce((promise, [ms, label]) => {
    return promise.then(
      () =>
        new Promise<void>(resolve => {
          statusEl.textContent = label;
          fillEl.style.width = `${Math.round((elapsed / totalTime) * 100)}%`;
          elapsed += ms;
          setTimeout(resolve, ms);
        }),
    );
  }, Promise.resolve()).then(async () => {
    fillEl.style.width = '100%';

    if (window.booru?.userIsSignedIn) {
      try {
        const resp = await fetch('/yacht', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-csrf-token': window.booru.csrfToken },
          body: '{}',
        });

        if (!resp.ok) {
          fillEl.style.background = '#c0392b';
          statusEl.innerHTML = `&#x2718;&#xfe0e; Payment declined (${resp.status}). Your bank has been notified. The CEO is disappointed.`;
          return;
        }
      } catch {
        fillEl.style.background = '#c0392b';
        statusEl.innerHTML =
          '&#x2718;&#xfe0e; Network error. Your money may or may not have left your account. Please try again.';
        return;
      }
    }

    statusEl.innerHTML = '&#x2714;&#xfe0e; Payment successful! The CEO has been notified. They say: <em>"Nice."</em>';
    setTimeout(onComplete, 2200);
  });
}

function dismiss(banner: HTMLElement, container: HTMLElement): void {
  const height = banner.offsetHeight;

  banner.style.transition = `transform 3s ease-in`;
  banner.style.transform = `translateY(-${height}px)`;

  container.style.transition = `margin-top 3s ease-in`;
  container.style.marginTop = '0';

  banner.addEventListener(
    'transitionend',
    () => {
      banner.remove();
      container.style.transition = '';
    },
    { once: true },
  );

  localStorage.setItem(STORAGE_KEY, '1');
}

export function setupDonationBanner(): void {
  if (localStorage.getItem(STORAGE_KEY)) return;

  const container = document.querySelector<HTMLElement>('#container');
  if (!container) return;

  let shown = false;

  const onScroll = () => {
    if (shown || window.scrollY < SCROLL_THRESHOLD) return;
    shown = true;
    window.removeEventListener('scroll', onScroll, { passive: true } as EventListenerOptions);

    const banner = buildBanner();

    // Measure height while off-screen
    banner.style.visibility = 'hidden';
    document.body.appendChild(banner);
    const height = banner.offsetHeight;
    banner.remove();

    // Start above the viewport
    banner.style.transform = `translateY(-${height}px)`;
    banner.style.visibility = '';
    document.body.insertBefore(banner, document.body.firstChild);

    // Commit explicit starting values and force reflow so the browser
    // has a baseline to animate from, then apply transitions.
    container.style.marginTop = '0px';
    container.getBoundingClientRect();

    banner.style.transition = `transform 3s ${EASE_IN_OUT}`;
    banner.style.transform = 'translateY(0)';

    container.style.transition = `margin-top 3s ${EASE_IN_OUT}`;
    container.style.marginTop = `${height}px`;

    const dismissBanner = () => dismiss(banner, container);
    banner.querySelector('#donation-banner-dismiss')!.addEventListener('click', dismissBanner);
    banner.querySelector('#donation-banner-donate')!.addEventListener('click', () => {
      runFakeCharge(banner, dismissBanner);
    });
    banner.querySelectorAll('.donation-banner__amount').forEach(btn => {
      btn.addEventListener('click', () => runFakeCharge(banner, dismissBanner));
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}
