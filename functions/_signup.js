export const signupAssets = `<script src="/subscribe.js" defer></script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`;

export function signup() {
  return `<section id="subscribe">
    <div><h2><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5h20v14H2z M2 6l10 8L22 6"/></svg> The HA briefing</h2><p>Practical smart home tips and news, delivered on weekdays.</p></div>
    <form action="/subscribe" method="post" class="sub-form">
      <input name="name" aria-label="Name" placeholder="Name" autocomplete="name" maxlength="80" required>
      <input name="email" aria-label="Email address" placeholder="you@example.com" type="email" autocomplete="email" maxlength="254" required>
      <button type="submit" class="primary">Subscribe</button>
      <div class="cf-turnstile" data-sitekey="0x4AAAAAAFXNHNNq9PO5vjk5" data-size="flexible" data-appearance="interaction-only"></div>
      <p class="sub-status" role="status"></p>
    </form></section>`;
}
