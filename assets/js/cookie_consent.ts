const STORAGE_KEY = 'mlp_gdpr_consent_v1';

interface ConsentEntry {
  id: string;
  label: string;
  description: string;
}

const PARTNERS: ConsentEntry[] = [
  {
    id: 'equestrian_analytics',
    label: 'Equestrian Analytics Corp.',
    description:
      'Tracks your browsing habits across all of Equestria to serve you maximally relevant hay advertisements and oat-based sponsored content.',
  },
  {
    id: 'celestia_ad_network',
    label: "Princess Celestia's Sun-Powered Ad Network",
    description:
      'Uses solar flare data, your precise GPS coordinates, and the phase of the moon to display sun-themed promotional banners at the exact moment you are most emotionally vulnerable.',
  },
  {
    id: 'twilight_friendship_data',
    label: "Twilight Sparkle's Friendship Data Collective",
    description:
      'Shares your full social graph, DMs, and friendship-quality scores with affiliated unicorn research institutions. All in the name of science.',
  },
  {
    id: 'rainbow_dash_metrics',
    label: 'Rainbow Dash Turbo Speed Metrics Ltd.',
    description:
      'Measures your scroll velocity, rage-click patterns, and general frustration levels to make your experience 20% cooler (for our A/B testing pipeline).',
  },
  {
    id: 'fluttershy_surveillance',
    label: "Fluttershy's Extremely Quiet Surveillance Inc.",
    description:
      "Monitors your device microphone for animal sounds and ambient noise to better understand your emotional state. It's okay, she promises not to tell anyone. (She will tell everyone.)",
  },
  {
    id: 'rarity_fashion_profile',
    label: "Rarity's Premium Fashion Profile Systems",
    description:
      'Constructs a detailed 4,000-point fashion-preference profile across 63 interest categories to facilitate targeted upselling of luxury saddlery and diamond-encrusted hoofwear.',
  },
  {
    id: 'applejack_data_farm',
    label: "Applejack's Honest-to-Goodness Data Farm™",
    description:
      'Harvests your personal data completely honestly, we promise. Nothing suspicious about this at all. No fine print. Certainly no data brokers. Applejack would never lie.',
  },
  {
    id: 'pinkie_prediction_engine',
    label: "Pinkie Pie's Party Planning Prediction Engine",
    description:
      'Predicts your exact birthday using keystroke timing analysis, then sells this information to approximately 2,400 party-supply vendors, balloon manufacturers, and insurance companies.',
  },
];

const LEGITIMATE_INTERESTS: ConsentEntry[] = [
  {
    id: 'discord_chaos_personalization',
    label: "Discord's Chaos-Based Personalization Bureau",
    description:
      'Randomly rearranges your site preferences every 48 hours to keep things interesting. For us. You have no say in this; it is our legitimate interest.',
  },
  {
    id: 'trixie_attention_maximization',
    label: "The Great and Powerful Trixie's Attention Maximization Bureau",
    description:
      'Employs mildly hypnotic scroll-bait, infinite pagination, and autoplay techniques to keep you on-site indefinitely. Trixie considers your free time to be her legitimate interest.',
  },
  {
    id: 'sombra_shadow_profiling',
    label: "King Sombra's Crystal Empire Shadow Profiling",
    description:
      'Builds a permanent, indelible shadow profile of you even after account deletion, ban, or death. The Crystal Heart powers our data centres. This cannot be stopped.',
  },
  {
    id: 'chrysalis_identity_aggregation',
    label: "Queen Chrysalis's Changeling Identity Aggregation Service",
    description:
      'Combines your data from 47 other websites where you thought you were anonymous to fingerprint you across all devices, including your smart fridge. Love is the fuel. Your data is the love.',
  },
  {
    id: 'tirek_energy_harvesting',
    label: "Lord Tirek's Energy Harvesting Consortium",
    description:
      'Deliberately degrades your device battery performance by running background cryptocurrency mining to incentivise purchasing from our premium power-bank affiliate partners.',
  },
  {
    id: 'cozy_glow_friend_finding',
    label: "Cozy Glow's Extremely Reasonable Friend-Finding Service",
    description:
      'Cross-references your personal data with various law-enforcement databases for completely innocent, totally above-board, definitely-not-alarming reasons. Friendship is magic!',
  },
  {
    id: 'nightmare_moon_retention',
    label: "Nightmare Moon's Eternal Night Retention System",
    description:
      "Algorithmically prevents you from feeling satisfied enough to close this tab. The night will last forever, or until you click 'Accept All', whichever comes first.",
  },
  {
    id: 'starlight_data_redistribution',
    label: "Starlight Glimmer's Equal Outcome Data Redistribution Initiative",
    description:
      'Redistributes your personal data equally among all 900+ of our partner organisations, because it is only fair that everyone gets the same amount of your data, whether you consent or not.',
  },
];

function buildToggle(entry: ConsentEntry, checked: boolean, type: 'partner' | 'interest'): HTMLElement {
  const row = document.createElement('div');
  row.className = 'mlp-consent__item';

  const header = document.createElement('div');
  header.className = 'mlp-consent__item-header';

  const labelEl = document.createElement('label');
  labelEl.className = 'mlp-consent__item-label';
  labelEl.htmlFor = `mlp-${type}-${entry.id}`;
  labelEl.textContent = entry.label;

  const toggle = document.createElement('input');
  toggle.type = 'checkbox';
  toggle.id = `mlp-${type}-${entry.id}`;
  toggle.className = 'mlp-consent__toggle';
  toggle.checked = checked;
  toggle.dataset.id = entry.id;
  toggle.dataset.type = type;

  const desc = document.createElement('p');
  desc.className = 'mlp-consent__item-desc';
  desc.textContent = entry.description;

  header.appendChild(labelEl);
  header.appendChild(toggle);
  row.appendChild(header);
  row.appendChild(desc);
  return row;
}

function buildPopup(): HTMLElement {
  const overlay = document.createElement('div');
  overlay.id = 'mlp-consent-overlay';
  overlay.className = 'mlp-consent__overlay';

  overlay.innerHTML = `
    <div class="mlp-consent__popup" role="dialog" aria-modal="true" aria-labelledby="mlp-consent-title">
      <div class="mlp-consent__header">
        <span class="mlp-consent__pony-icon" aria-hidden="true">🐴</span>
        <h2 class="mlp-consent__title" id="mlp-consent-title">We Value Your Privacy &amp; Your Friendship!</h2>
      </div>

      <div class="mlp-consent__body">
        <p>
          We and our <strong>900+ trusted pony partners</strong> use cookies and similar tracking technologies
          to deliver a personalised experience, measure performance, and ensure the continued harmony of
          Equestria. Some of this is strictly necessary; the rest is just us being very, very thorough.
        </p>
        <p>
          You can <strong>Accept All</strong> to embrace the magic of friendship (and targeted advertising),
          or click <strong>Manage Preferences</strong> to individually review each deeply reasonable purpose.
          Rejecting all may cause mild chaos. Discord is not responsible for any resulting chaos.
        </p>
      </div>

      <div class="mlp-consent__footer">
        <button class="mlp-consent__btn mlp-consent__btn--accept" id="mlp-consent-accept-all">
          ✨ Accept All &amp; Embrace the Magic
        </button>
        <button class="mlp-consent__btn mlp-consent__btn--manage" id="mlp-consent-manage">
          Manage Preferences (if you must)
        </button>
      </div>

      <div class="mlp-consent__prefs" id="mlp-consent-prefs" hidden>
        <div class="mlp-consent__tabs" role="tablist">
          <button class="mlp-consent__tab mlp-consent__tab--active" role="tab" data-tab="partners" id="mlp-tab-partners" aria-selected="true" aria-controls="mlp-panel-partners">
            Our Partners
          </button>
          <button class="mlp-consent__tab" role="tab" data-tab="interests" id="mlp-tab-interests" aria-selected="false" aria-controls="mlp-panel-interests">
            Legitimate Interests
          </button>
        </div>

        <div class="mlp-consent__panel" id="mlp-panel-partners" role="tabpanel" aria-labelledby="mlp-tab-partners">
          <p class="mlp-consent__panel-intro">
            These partners require your explicit consent. They are <em>very</em> excited to receive it.
            By default, they have been left unchecked — though they would prefer otherwise.
          </p>
          <div id="mlp-partners-list"></div>
        </div>

        <div class="mlp-consent__panel" id="mlp-panel-interests" role="tabpanel" aria-labelledby="mlp-tab-interests" hidden>
          <p class="mlp-consent__panel-intro">
            These purposes rely on our <em>legitimate interests</em> — a legal basis that essentially
            means we really, really want to do this. You may object below, and we will consider your
            objection for approximately 0.003 seconds before proceeding anyway.
          </p>
          <div id="mlp-interests-list"></div>
        </div>

        <div class="mlp-consent__prefs-footer">
          <button class="mlp-consent__btn mlp-consent__btn--accept" id="mlp-consent-accept-all-2">
            ✨ Accept All
          </button>
          <button class="mlp-consent__btn mlp-consent__btn--save" id="mlp-consent-save">
            Save My Choices (Under Protest)
          </button>
        </div>
      </div>
    </div>
  `;

  return overlay;
}

function dismiss(overlay: HTMLElement): void {
  overlay.classList.add('mlp-consent__overlay--hidden');
  setTimeout(() => overlay.remove(), 400);
}

function saveAndDismiss(overlay: HTMLElement, acceptAll: boolean): void {
  const partnerIds = PARTNERS.map(p => p.id);
  const interestIds = LEGITIMATE_INTERESTS.map(i => i.id);

  let partnerConsent: Record<string, boolean>;
  let interestConsent: Record<string, boolean>;

  if (acceptAll) {
    partnerConsent = Object.fromEntries(partnerIds.map(id => [id, true]));
    interestConsent = Object.fromEntries(interestIds.map(id => [id, true]));
  } else {
    partnerConsent = Object.fromEntries(
      partnerIds.map(id => {
        const el = overlay.querySelector<HTMLInputElement>(`#mlp-partner-${id}`);
        return [id, el ? el.checked : false];
      }),
    );
    interestConsent = Object.fromEntries(
      interestIds.map(id => {
        const el = overlay.querySelector<HTMLInputElement>(`#mlp-interest-${id}`);
        return [id, el ? el.checked : true];
      }),
    );
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ partners: partnerConsent, interests: interestConsent, timestamp: Date.now() }),
  );

  dismiss(overlay);
}

export function setupCookieConsent(): void {
  if (localStorage.getItem(STORAGE_KEY)) return;

  const overlay = buildPopup();
  document.body.appendChild(overlay);

  // Populate partner list
  const partnersList = overlay.querySelector('#mlp-partners-list')!;
  PARTNERS.forEach(p => partnersList.appendChild(buildToggle(p, false, 'partner')));

  // Populate legitimate interests list (pre-checked)
  const interestsList = overlay.querySelector('#mlp-interests-list')!;
  LEGITIMATE_INTERESTS.forEach(i => interestsList.appendChild(buildToggle(i, true, 'interest')));

  // Accept All buttons
  overlay.querySelector('#mlp-consent-accept-all')!.addEventListener('click', () => {
    saveAndDismiss(overlay, true);
  });
  overlay.querySelector('#mlp-consent-accept-all-2')!.addEventListener('click', () => {
    saveAndDismiss(overlay, true);
  });

  // Save preferences
  overlay.querySelector('#mlp-consent-save')!.addEventListener('click', () => {
    saveAndDismiss(overlay, false);
  });

  // Manage preferences toggle
  const prefsPanel = overlay.querySelector<HTMLElement>('#mlp-consent-prefs')!;
  overlay.querySelector('#mlp-consent-manage')!.addEventListener('click', () => {
    prefsPanel.hidden = !prefsPanel.hidden;
    const btn = overlay.querySelector<HTMLButtonElement>('#mlp-consent-manage')!;
    btn.textContent = prefsPanel.hidden ? 'Manage Preferences (if you must)' : 'Hide Preferences';
  });

  // Tabs
  const tabs = overlay.querySelectorAll<HTMLButtonElement>('.mlp-consent__tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('mlp-consent__tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('mlp-consent__tab--active');
      tab.setAttribute('aria-selected', 'true');

      const targetTab = tab.dataset.tab!;
      overlay.querySelectorAll<HTMLElement>('.mlp-consent__panel').forEach(panel => {
        panel.hidden = panel.id !== `mlp-panel-${targetTab}`;
      });
    });
  });

  // Trigger entrance animation on next frame
  requestAnimationFrame(() => overlay.classList.add('mlp-consent__overlay--visible'));
}
