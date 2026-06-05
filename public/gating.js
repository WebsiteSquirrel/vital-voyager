/**
 * Vital Voyager — Premium Dossier Gating SDK
 * Drop-in client-side integration script for Webflow CMS pages.
 * 
 * Works dynamically and domain-agnostically with the Supabase & Next.js backend.
 */
(function () {
  // If leaving the reset password page without completing, clear the session immediately
  try {
    if (localStorage.getItem('vv_reset_active') === 'true') {
      localStorage.removeItem('vv_reset_active');
      localStorage.removeItem('vv_reset_unloaded');
      localStorage.removeItem('vv_profile_cache');
      window.location.href = '/app/api/auth/signout';
      return;
    }
  } catch (e) {}

  // 0. Synchronously resolve cached authentication to prevent rendering flicker (jerk/shift)
  let cachedUser = null;
  try {
    const cached = localStorage.getItem('vv_profile_cache');
    if (cached) {
      cachedUser = JSON.parse(cached);
    }
  } catch (e) {}

  const hasCachedSession = !!(cachedUser && cachedUser.authenticated);

  // Inject pre-paint CSS to prevent layout jerk/shift.
  // We show the CORRECT element at opacity:0 (keeping layout stable),
  // and hide the wrong one with display:none. The smooth fade fires after JS resolves.
  const flickerStyle = document.createElement('style');
  flickerStyle.id = 'vv-flicker-guard';
  flickerStyle.innerHTML = `
    ${hasCachedSession ? `
      [data-auth="guest"] { display: none !important; }
      [data-auth="authenticated"], [data-auth="logout"] { display: inline-block !important; opacity: 0; }
    ` : `
      [data-auth="authenticated"], [data-auth="logout"] { display: none !important; }
      [data-auth="guest"] { display: inline-block !important; opacity: 0; }
    `}
  `;
  document.documentElement.appendChild(flickerStyle);

  // 1. Inject Premium Gating CSS Styles dynamically
  const injectStyles = () => {
    const css = `
      /* Gated Wrapper */
      .dossier-gated-container {
        position: relative !important;
      }

      /* Locked Glassmorphic Content Blur */
      .dossier-gated-blurred {
        filter: blur(14px) !important;
        pointer-events: none !important;
        user-select: none !important;
        opacity: 0.5 !important;
        transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) !important;
      }

      /* Gold Premium Lock Overlay */
      .dossier-lock-overlay {
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        background: linear-gradient(135deg, rgba(10, 20, 38, 0.9) 0%, rgba(15, 30, 53, 0.95) 100%) !important;
        backdrop-filter: blur(10px) !important;
        -webkit-backdrop-filter: blur(10px) !important;
        border: 1px solid rgba(201, 168, 76, 0.15) !important;
        padding: 40px 24px !important;
        text-align: center !important;
        z-index: 100 !important;
        border-radius: 4px !important;
        animation: dossierFadeIn 0.5s ease forwards !important;
      }

      /* Lock Badge Icon */
      .dossier-lock-icon {
        font-size: 32px !important;
        margin-bottom: 16px !important;
        color: #c9a84c !important;
        filter: drop-shadow(0 0 10px rgba(201, 168, 76, 0.3)) !important;
      }

      /* Headline styling */
      .dossier-lock-title {
        color: #ffffff !important;
        font-family: 'Jost', Arial, sans-serif !important;
        font-size: 18px !important;
        font-weight: 500 !important;
        letter-spacing: 0.05em !important;
        text-transform: uppercase !important;
        margin: 0 0 12px 0 !important;
      }

      /* Tagline */
      .dossier-lock-tagline {
        color: #c9a84c !important;
        font-family: 'Jost', Arial, sans-serif !important;
        font-size: 11px !important;
        letter-spacing: 0.15em !important;
        text-transform: uppercase !important;
        margin-bottom: 16px !important;
        font-weight: 600 !important;
      }

      /* Description */
      .dossier-lock-description {
        color: rgba(255, 255, 255, 0.7) !important;
        font-family: 'Jost', Arial, sans-serif !important;
        font-size: 13.5px !important;
        line-height: 1.6 !important;
        max-width: 440px !important;
        margin: 0 0 24px 0 !important;
      }

      /* Beautiful Call to Action Buttons */
      .dossier-lock-button-group {
        display: flex !important;
        gap: 12px !important;
        flex-wrap: wrap !important;
        justify-content: center !important;
      }

      .dossier-lock-btn {
        background-color: #c9a84c !important;
        color: #0f1e35 !important;
        border: 1px solid #c9a84c !important;
        font-family: 'Jost', Arial, sans-serif !important;
        font-size: 11px !important;
        font-weight: 600 !important;
        letter-spacing: 0.15em !important;
        text-transform: uppercase !important;
        padding: 12px 24px !important;
        cursor: pointer !important;
        text-decoration: none !important;
        transition: all 0.3s ease !important;
        border-radius: 0px !important;
      }

      .dossier-lock-btn:hover {
        background-color: transparent !important;
        color: #c9a84c !important;
        box-shadow: 0 0 15px rgba(201, 168, 76, 0.3) !important;
      }

      .dossier-lock-btn-secondary {
        background-color: transparent !important;
        color: #ffffff !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
        font-family: 'Jost', Arial, sans-serif !important;
        font-size: 11px !important;
        font-weight: 500 !important;
        letter-spacing: 0.15em !important;
        text-transform: uppercase !important;
        padding: 12px 24px !important;
        cursor: pointer !important;
        text-decoration: none !important;
        transition: all 0.3s ease !important;
        border-radius: 0px !important;
      }

      .dossier-lock-btn-secondary:hover {
        border-color: #ffffff !important;
        background-color: rgba(255, 255, 255, 0.05) !important;
      }

      @keyframes dossierFadeIn {
        from { opacity: 0; transform: scale(0.98); }
        to { opacity: 1; transform: scale(1); }
      }

      /* Hide all data-auth elements by default to prevent layout jerks/shifts */
      [data-auth] {
        display: none !important;
      }
      /* Step 2: In-layout but invisible — no layout shift, no jerk */
      .auth-resolved {
        display: inline-block !important;
        opacity: 0;
      }
      /* Step 3: Added on next paint frame — triggers smooth CSS transition */
      .auth-visible {
        opacity: 1 !important;
        transition: opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1) !important;
      }
      /* Block-level containers (dropdown wrappers etc.) */
      .auth-resolved.w-dropdown {
        display: block !important;
      }

      /* Default blurs/hides on gated content to prevent unauthenticated data leaks and visual pops */
      [data-tier-gate] > *:not(.dossier-lock-overlay) {
        filter: blur(14px) !important;
        pointer-events: none !important;
        user-select: none !important;
        opacity: 0.5 !important;
        transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) !important;
      }
      [data-tier-gate][data-gate-action="hide"] {
        display: none !important;
      }

      /* Authorized coordinates resolve visual blurs/hides smoothly */
      .dossier-authorized > *:not(.dossier-lock-overlay) {
        filter: none !important;
        pointer-events: auto !important;
        user-select: auto !important;
        opacity: 1 !important;
      }
      .dossier-authorized[data-gate-action="hide"] {
        display: revert !important;
      }

      /* Card Lock Overlay */
      .dossier-card-lock-overlay {
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        background: rgba(10, 20, 38, 0.88) !important;
        backdrop-filter: blur(8px) !important;
        -webkit-backdrop-filter: blur(8px) !important;
        border: 1px solid rgba(201, 168, 76, 0.15) !important;
        padding: 20px !important;
        text-align: center !important;
        z-index: 50 !important;
        border-radius: 4px !important;
        animation: dossierFadeIn 0.4s ease forwards !important;
      }

      .dossier-card-lock-icon {
        font-size: 24px !important;
        margin-bottom: 8px !important;
        color: #c9a84c !important;
        filter: drop-shadow(0 0 8px rgba(201, 168, 76, 0.3)) !important;
      }

      .dossier-card-lock-title {
        color: #ffffff !important;
        font-family: 'Jost', Arial, sans-serif !important;
        font-size: 14px !important;
        font-weight: 500 !important;
        letter-spacing: 0.05em !important;
        text-transform: uppercase !important;
        margin: 0 0 6px 0 !important;
      }

      .dossier-card-lock-tagline {
        color: #c9a84c !important;
        font-family: 'Jost', Arial, sans-serif !important;
        font-size: 10px !important;
        letter-spacing: 0.12em !important;
        text-transform: uppercase !important;
        margin-bottom: 12px !important;
        font-weight: 600 !important;
      }

      .dossier-card-lock-btn {
        background-color: #c9a84c !important;
        color: #0f1e35 !important;
        border: 1px solid #c9a84c !important;
        font-family: 'Jost', Arial, sans-serif !important;
        font-size: 10px !important;
        font-weight: 600 !important;
        letter-spacing: 0.12em !important;
        text-transform: uppercase !important;
        padding: 8px 16px !important;
        cursor: pointer !important;
        text-decoration: none !important;
        transition: all 0.3s ease !important;
        border-radius: 0px !important;
      }

      .dossier-card-lock-btn:hover {
        background-color: transparent !important;
        color: #c9a84c !important;
        box-shadow: 0 0 10px rgba(201, 168, 76, 0.3) !important;
      }

      .dossier-card-gated-blurred {
        filter: blur(6px) !important;
        pointer-events: none !important;
        user-select: none !important;
        opacity: 0.6 !important;
        transition: all 0.4s ease !important;
      }
    `;
    const styleNode = document.createElement('style');
    styleNode.innerHTML = css;
    document.head.appendChild(styleNode);
  };

  // 2. Map Tiers to numeric weights for quick ranking comparison
  const TIER_WEIGHTS = {
    guest: 0,
    explorer: 1,
    voyager: 2,
    elite: 3
  };

  // 3. Main Gating Core
  const initializeGating = async () => {
    // Inject the CSS rules
    injectStyles();

    let userState = {
      authenticated: false,
      fullName: '',
      email: '',
      tier: 'guest',
      unlockedDestinations: [],
      avatarUrl: '',
      phone: ''
    };

    if (cachedUser && cachedUser.authenticated) {
      userState = {
        authenticated: true,
        fullName: cachedUser.fullName || '',
        email: cachedUser.email || '',
        tier: cachedUser.tier || 'explorer',
        avatarUrl: cachedUser.avatarUrl || '',
        phone: cachedUser.phone || '',
        unlockedDestinations: cachedUser.unlockedDestinations || []
      };
    }

    const userTierWeight = TIER_WEIGHTS[userState.tier] || 0;

    // Resolve destination slug from document body or unique page-level attribute (avoiding matching catalog cards)
    let destinationSlug = document.body.getAttribute('data-destination-slug');
    if (!destinationSlug) {
      const slugElements = document.querySelectorAll('[data-destination-slug]');
      if (slugElements.length === 1 && !slugElements[0].hasAttribute('data-destination-card')) {
        destinationSlug = slugElements[0].getAttribute('data-destination-slug');
      }
    }

    let previewAllowed = false;
    let previewDetails = null;

    if (destinationSlug && userState.authenticated && userState.tier === 'explorer') {
      try {
        const previewRes = await fetch('/app/api/destinations/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: destinationSlug })
        });
        if (previewRes.ok) {
          const previewData = await previewRes.json();
          previewAllowed = !!previewData.allowed;
          previewDetails = previewData;
        }
      } catch (err) {
        console.warn('[Vital Voyager SDK] Failed to verify preview permissions:', err);
      }
    }

    // Reference to MutationObserver
    let observer = null;

    // A reusable function to apply the gating rules.
    const applyGatingRules = () => {
      // Disconnect observer to avoid triggering infinite mutation loops when we modify the DOM
      if (observer) {
        observer.disconnect();
      }

      // Remove flicker guard once we apply the rules
      const guard = document.getElementById('vv-flicker-guard');
      if (guard) guard.remove();

      // Smooth show: element enters layout at opacity:0, then fades in on next paint
      // Idempotent: checks data-auth-state so repeated calls never re-trigger the animation
      function showElement(el) {
        if (el.getAttribute('data-auth-state') === 'visible') return; // already shown
        el.setAttribute('data-auth-state', 'visible');
        el.classList.remove('auth-visible');
        el.classList.add('auth-resolved');
        // Double rAF: first frame = visible in layout at opacity:0
        // second frame = CSS transition kicks in to opacity:1
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.classList.add('auth-visible');
          });
        });
      }

      // Smooth hide: fade to opacity:0, then pull from layout after transition ends
      // Idempotent: only acts if element is currently shown
      function hideElement(el) {
        const currentState = el.getAttribute('data-auth-state');
        if (currentState === 'hidden' || !currentState) return; // already hidden
        el.setAttribute('data-auth-state', 'hidden');
        el.classList.remove('auth-visible');
        const onEnd = () => {
          el.classList.remove('auth-resolved');
          el.removeEventListener('transitionend', onEnd);
        };
        el.addEventListener('transitionend', onEnd);
        setTimeout(() => {
          el.classList.remove('auth-resolved');
          el.removeEventListener('transitionend', onEnd);
        }, 400);
      }

      // A. Handle Authentication Button Visibility (data-auth attributes)
      const authElements = document.querySelectorAll('[data-auth]');
      authElements.forEach(el => {
        const action = el.getAttribute('data-auth');
        if (action === 'guest') {
          if (!userState.authenticated) {
            showElement(el);
          } else {
            hideElement(el);
          }
        } else if (action === 'authenticated' || action === 'logout') {
          if (userState.authenticated) {
            showElement(el);
          } else {
            hideElement(el);
          }
          if (action === 'logout') {
            if (el.tagName.toLowerCase() === 'a') {
              el.setAttribute('href', '/app/api/auth/signout');
            }
            if (!el.hasAttribute('data-logout-bound')) {
              el.setAttribute('data-logout-bound', 'true');
              el.addEventListener('click', () => {
                try {
                  localStorage.removeItem('vv_profile_cache');
                } catch (err) {}
                if (el.tagName.toLowerCase() !== 'a') {
                  window.location.href = '/app/api/auth/signout';
                }
              });
            }
          }
        }
      });

      // B. Handle Premium Content Segment Gating (data-tier-gate attributes)
      const gatedElements = document.querySelectorAll('[data-tier-gate]');
      gatedElements.forEach(el => {
        const requiredTier = (el.getAttribute('data-tier-gate') || 'voyager').toLowerCase();
        const requiredWeight = TIER_WEIGHTS[requiredTier] || 2; // Default to voyager
        const gateAction = el.getAttribute('data-gate-action') || 'blur';

        const isThisDestination = el.getAttribute('data-destination-slug') || destinationSlug;

        // If user is authorized via the dynamic preview limit
        if (isThisDestination && previewAllowed) {
          el.classList.add('dossier-authorized');
          el.classList.remove('dossier-gated-container');
          const existingOverlay = el.querySelector('.dossier-lock-overlay');
          if (existingOverlay) existingOverlay.remove();
          return;
        }

        // If user does not meet the necessary weight limit
        if (userTierWeight < requiredWeight) {
          // Default: beautiful glassmorphic blur container setup (excluding lock text)
          el.classList.add('dossier-gated-container');

          // Tailor CTAs and copy based on user status (Guest vs Explorer)
          let titleText = '🔒 ACCESS ARCHIVE SECURED';
          let subtitleText = `${requiredTier} Tier Required`;
          let descriptionText = 'This detailed country briefing, emergency medical clinic directory, and health vaccination checklists are locked. Authorized access is granted to premium tiers.';
          let primaryBtnText = 'Upgrade Passport';
          let primaryBtnHref = '/app/dashboard';
          let secondaryBtn = '';

          if (!userState.authenticated) {
            // Guest State Custom Message
            titleText = '🔒 MEDICAL BRIEF SECURED';
            subtitleText = 'AUTHENTICATION MANDATORY';
            descriptionText = 'Register an account to initialize your country dossier passport, or sign in to verify active standard Voyager access.';
            primaryBtnText = 'Start Free Account';
            primaryBtnHref = '/app/signup';
            secondaryBtn = `<a href="/app/login" class="dossier-lock-btn-secondary">Sign In</a>`;
          } else if (userState.tier === 'explorer') {
            if (isThisDestination && previewDetails?.reason === 'limit_reached') {
              // Explorer has exhausted monthly previews limit
              titleText = '🔒 FREE PREVIEWS EXHAUSTED';
              subtitleText = '3 / 3 MONTHLY LIMIT REACHED';
              descriptionText = 'You have used all 3 free destination previews for this month. Upgrade to Voyager for unlimited coordinates, vaccine checkers, and real-time medical dossiers.';
              primaryBtnText = 'Upgrade to Voyager';
              primaryBtnHref = '/app/dashboard?tab=billing';
            } else {
              // Logged in Explorer Tier Custom Message
              titleText = '🔒 VOYAGER PORTAL LOCKED';
              subtitleText = 'UPGRADE REQUIRED';
              descriptionText = 'Your Explorer plan preview does not cover this travel dossier. Upgrade your coordinates to unlock full directories and real-time medical vectors.';
              primaryBtnText = 'Upgrade to Voyager';
              primaryBtnHref = '/app/dashboard'; // The dashboard billing tab manages upgrades
            }
          } else if (userState.tier === 'voyager' && requiredTier === 'elite') {
            // Logged in Voyager viewing Elite exclusive material
            titleText = '👑 ELITE HEALTH VAULT';
            subtitleText = 'ELITE PLAN MANDATORY';
            descriptionText = 'This content is exclusive to annual Elite members, including priority medical director consulting tools.';
            primaryBtnText = 'Upgrade to Elite';
            primaryBtnHref = '/app/dashboard';
          }

          // Append overlay over the content if it doesn't already exist
          if (!el.querySelector('.dossier-lock-overlay')) {
            const overlay = document.createElement('div');
            overlay.className = 'dossier-lock-overlay';
            overlay.innerHTML = `
              <div class="dossier-lock-icon">🔒</div>
              <h3 class="dossier-lock-title">${titleText}</h3>
              <span class="dossier-lock-tagline">${subtitleText}</span>
              <p class="dossier-lock-description">${descriptionText}</p>
              <div class="dossier-lock-button-group">
                <a href="${primaryBtnHref}" class="dossier-lock-btn">${primaryBtnText}</a>
                ${secondaryBtn}
              </div>
            `;
            el.appendChild(overlay);
          }
        } else {
          // Authorized: ensure standard display and strip any old locked styling
          el.classList.add('dossier-authorized');
          el.classList.remove('dossier-gated-container');
          const existingOverlay = el.querySelector('.dossier-lock-overlay');
          if (existingOverlay) existingOverlay.remove();
        }
      });

      // C. Handle Destination Card Gating on Catalog Pages
      if (userState.authenticated && userState.tier === 'explorer' && userState.unlockedDestinations.length >= 3) {
        // Find all elements representing catalog cards
        const cards = document.querySelectorAll('[data-destination-card], [data-destination-slug]');
        
        cards.forEach(card => {
          // Exclude page-level template root components
          if (card === document.body || card.getAttribute('id') === 'dossier-detail-root') return;
          
          // Exclude the current page dossier container if viewing a detail page
          const cardSlug = card.getAttribute('data-destination-card') || card.getAttribute('data-destination-slug');
          if (!cardSlug) return;
          if (destinationSlug && cardSlug === destinationSlug) return;

          // If the destination is not in their unlocked list, hide or overlay a lock
          if (!userState.unlockedDestinations.includes(cardSlug)) {
            const cardAction = card.getAttribute('data-card-action') || 'lock';
            
            if (cardAction === 'hide') {
              card.style.setProperty('display', 'none', 'important');
            } else {
              // Apply card lock styles
              card.classList.add('dossier-gated-container');
              
              // Blur direct children (skipping the lock overlay itself)
              Array.from(card.children).forEach(child => {
                if (!child.classList.contains('dossier-card-lock-overlay')) {
                  child.classList.add('dossier-card-gated-blurred');
                }
              });

              // Add the lock overlay if not already injected
              if (!card.querySelector('.dossier-card-lock-overlay')) {
                const cardOverlay = document.createElement('div');
                cardOverlay.className = 'dossier-card-lock-overlay';
                cardOverlay.innerHTML = `
                  <div class="dossier-card-lock-icon">🔒</div>
                  <h4 class="dossier-card-lock-title">Dossier Locked</h4>
                  <span class="dossier-card-lock-tagline">Explorer Limit Reached</span>
                  <a href="/app/dashboard?tab=billing" class="dossier-card-lock-btn">Upgrade</a>
                `;
                card.appendChild(cardOverlay);
              }
            }
          }
        });
      }

      // D. Handle Dynamic Profile Attributes Binding
      const bindField = (selector, getValue, isImage = false) => {
        const elements = document.querySelectorAll(selector);
        if (elements.length === 0) return;

        const value = getValue(userState);
        if (!value) return;

        elements.forEach(el => {
          if (isImage) {
            // Crossfade helper: instantly hides the placeholder, preloads the real
            // image in memory, then swaps src and fades in once ready — no flash.
            const applyAvatar = (imgEl) => {
              if (imgEl.getAttribute('data-avatar-loaded') === value) return; // already set
              imgEl.setAttribute('data-avatar-loaded', value);
              imgEl.style.opacity = '0';
              imgEl.style.transition = 'opacity 0.3s ease';
              const preload = new Image();
              preload.onload = () => {
                imgEl.src = value;
                requestAnimationFrame(() => { imgEl.style.opacity = '1'; });
              };
              preload.onerror = () => {
                // Fallback: just set src if preload fails
                imgEl.src = value;
                imgEl.style.opacity = '1';
              };
              preload.src = value;
            };

            if (el.tagName.toLowerCase() === 'img') {
              applyAvatar(el);
            } else {
              const innerImg = el.querySelector('img');
              if (innerImg) {
                applyAvatar(innerImg);
              } else {
                el.style.backgroundImage = `url(${value})`;
                el.style.backgroundSize = 'cover';
                el.style.backgroundPosition = 'center';
                Array.from(el.children).forEach(child => {
                  child.style.display = 'none';
                });
              }
            }
          } else {
            el.textContent = value;
          }
        });
      };


      bindField(
        '[data-user-name], [data-user-field="name"], [data-user-field="fullName"]',
        state => state.fullName
      );
      bindField(
        '[data-user-email], [data-user-field="email"]',
        state => state.email
      );
      bindField(
        '[data-user-tier], [data-user-field="tier"]',
        state => state.tier.toUpperCase()
      );
      bindField(
        '[data-user-phone], [data-user-field="phone"]',
        state => state.phone
      );
      bindField(
        '[data-user-avatar], [data-user-field="avatar"], [data-user-field="image"], [data-user-field="avatarUrl"]',
        state => state.avatarUrl,
        true
      );

      // Reconnect observer to monitor for any subsequent DOM modifications
      if (observer) {
        observer.observe(document.body, { childList: true, subtree: true });
      }
    };

    // Initialize MutationObserver to watch for dynamically added elements (e.g. Webflow CMS pagination load more)
    let mutationTimeout = null;
    observer = new MutationObserver(() => {
      if (mutationTimeout) clearTimeout(mutationTimeout);
      mutationTimeout = setTimeout(() => {
        applyGatingRules();
      }, 50); // batch and debounce modifications
    });

    // Only apply rules immediately if we have a known cached state.
    // If there's no cache (first visit, cleared storage, incognito), keep the flicker
    // guard visible and let the API response be the first and only call — preventing
    // the "guest button flash" when an authenticated user has an empty cache.
    if (cachedUser && cachedUser.authenticated) {
      applyGatingRules();
    }

    // Fetch fresh user session state from Next.js in the background
    (async () => {
      try {
        const response = await fetch('/app/api/auth/session');
        if (response.ok) {
          const data = await response.json();
          if (data.authenticated) {
            const freshState = {
              authenticated: true,
              fullName: data.fullName,
              email: data.email,
              tier: data.tier || 'explorer',
              avatarUrl: data.avatarUrl || '',
              phone: data.phone || '',
              unlockedDestinations: data.unlockedDestinations || []
            };

            const stateChanged = JSON.stringify(userState) !== JSON.stringify(freshState);
            if (stateChanged || !cachedUser) {
              userState = freshState;
              try {
                localStorage.setItem('vv_profile_cache', JSON.stringify(freshState));
              } catch (e) {}
              applyGatingRules();
            }
          } else {
            // User is not authenticated — only re-render if state actually changed
            const stateChanged = userState.authenticated !== false;
            if (stateChanged || !cachedUser) {
              userState = {
                authenticated: false,
                fullName: '',
                email: '',
                tier: 'guest',
                unlockedDestinations: [],
                avatarUrl: '',
                phone: ''
              };
              try {
                localStorage.removeItem('vv_profile_cache');
              } catch (e) {}
              applyGatingRules();
            }
          }
        } else {
          // API error — treat as not authenticated
          const stateChanged = userState.authenticated !== false;
          if (stateChanged || !cachedUser) {
            userState = {
              authenticated: false,
              fullName: '',
              email: '',
              tier: 'guest',
              unlockedDestinations: [],
              avatarUrl: '',
              phone: ''
            };
            try {
              localStorage.removeItem('vv_profile_cache');
            } catch (e) {}
            applyGatingRules();
          }
        }
      } catch (err) {
        console.warn('[Vital Voyager SDK] Failed to connect with auth API.', err);
        // On network error, fall back to cached state or guest
        if (!cachedUser) {
          applyGatingRules();
        }
      }
    })();
  };

  // Run on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeGating);
  } else {
    initializeGating();
  }
})();
