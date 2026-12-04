/**
 * The "fill in the sentence" booking request.
 * Picks up ?facial=glow from links elsewhere on the site, replaces the selects
 * with styled menus, and POSTs JSON to data-endpoint when one is set.
 */
interface Option { v: string; t: string; concern: string }

export function initBooking() {
  const root = document.querySelector<HTMLElement>('[data-req]');
  const form = root?.querySelector<HTMLFormElement>('[data-form]');
  if (!root || !form) return;
  const { facials: options } = JSON.parse(root.dataset.reqData ?? '{"facials":[]}') as { facials: Option[] };
  const endpoint = root.dataset.endpoint ?? '';
  const section = root.closest('.req');
  const err = root.querySelector('[data-err]');
  const fits = [...form.querySelectorAll<HTMLElement>('.fit')];
  const field = <T extends HTMLElement = HTMLInputElement>(name: string) => form.elements.namedItem(name) as unknown as T;

  // Each field's wrapper mirrors its value so it can size itself to the text.
  const mirror = (fit: HTMLElement) => {
    const el = fit.firstElementChild;
    if (el instanceof HTMLSelectElement) fit.dataset.v = el.selectedOptions[0]?.textContent ?? '';
    else if (el instanceof HTMLInputElement) fit.dataset.v = el.value || el.placeholder;
  };
  fits.forEach((fit) => {
    mirror(fit);
    fit.firstElementChild?.addEventListener('input', () => {
      mirror(fit);
      fit.classList.remove('bad');
    });
    fit.firstElementChild?.addEventListener('change', () => mirror(fit));
  });

  // Styled menus in place of the native selects (which stay in the form for submission).
  const backdrop = document.createElement('div');
  backdrop.className = 'menu-back';
  document.body.append(backdrop);
  let openFit: HTMLElement | null = null;
  const close = () => {
    if (!openFit) return;
    openFit.classList.remove('open');
    openFit.querySelector('.pick')?.setAttribute('aria-expanded', 'false');
    backdrop.classList.remove('on');
    openFit = null;
  };

  fits
    .filter((f) => f.classList.contains('sel'))
    .forEach((fit) => {
      const select = fit.querySelector('select')!;
      const label = select.getAttribute('aria-label') ?? '';
      const pick = document.createElement('button');
      pick.type = 'button';
      pick.className = 'pick';
      pick.setAttribute('aria-haspopup', 'listbox');
      pick.setAttribute('aria-expanded', 'false');
      pick.setAttribute('aria-label', label);
      const menu = document.createElement('ul');
      menu.className = 'menu';
      menu.setAttribute('role', 'listbox');
      menu.setAttribute('aria-label', label);

      const sync = () => {
        pick.textContent = select.selectedOptions[0]?.textContent ?? '';
        [...menu.children].forEach((li, i) => {
          const on = i === select.selectedIndex;
          li.setAttribute('aria-selected', String(on));
          li.classList.toggle('sel', on);
        });
        mirror(fit);
      };
      [...select.options].forEach((opt, i) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.tabIndex = -1;
        li.innerHTML = `<span class="menu__n">0${i + 1}</span><span></span>`;
        li.lastElementChild!.textContent = opt.textContent;
        li.addEventListener('click', () => {
          select.selectedIndex = i;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          close();
          pick.focus();
        });
        menu.append(li);
      });
      select.tabIndex = -1;
      select.setAttribute('aria-hidden', 'true');
      fit.classList.add('enh');
      fit.append(pick, menu);
      select.addEventListener('change', sync);
      sync();

      const focusItem = (i: number) => {
        const items = [...menu.children] as HTMLElement[];
        items[(i + items.length) % items.length]?.focus();
      };
      pick.addEventListener('click', () => {
        const wasOpen = openFit === fit;
        close();
        if (wasOpen) return;
        openFit = fit;
        fit.classList.add('open');
        pick.setAttribute('aria-expanded', 'true');
        if (window.matchMedia('(max-width: 880px)').matches) backdrop.classList.add('on');
        window.setTimeout(() => focusItem(select.selectedIndex), 60);
      });
      pick.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          pick.click();
        }
      });
      menu.addEventListener('keydown', (e) => {
        const i = [...menu.children].indexOf(document.activeElement as Element);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          focusItem(i + 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          focusItem(i - 1);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          (document.activeElement as HTMLElement).click();
        } else if (e.key === 'Escape' || e.key === 'Tab') {
          close();
          if (e.key === 'Escape') pick.focus();
        }
      });
    });
  document.addEventListener('click', (e) => {
    if (openFit && !(e.target as HTMLElement).closest('.fit.open')) close();
  });
  backdrop.addEventListener('click', close);

  // Choosing a facial suggests the matching concern.
  const facial = field<HTMLSelectElement>('facial');
  const concern = field<HTMLSelectElement>('concern');
  facial.addEventListener('change', () => {
    const o = options.find((x) => x.v === facial.value);
    if (!o) return;
    concern.value = o.concern;
    concern.dispatchEvent(new Event('change', { bubbles: true }));
  });

  const choose = (id: string) => {
    const o = options.find((x) => x.v === id);
    if (!o) return;
    facial.value = o.v;
    concern.value = o.concern;
    facial.dispatchEvent(new Event('change', { bubbles: true }));
    concern.dispatchEvent(new Event('change', { bubbles: true }));
    fits.forEach(mirror);
    section?.classList.remove('sent');
  };
  const fromUrl = new URLSearchParams(location.search).get('facial');
  if (fromUrl) choose(fromUrl);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = field('name').value.trim();
    const contact = field('contact').value.trim();
    fits.forEach((f) => f.classList.remove('bad'));
    if (!name || !contact) {
      if (!name) field('name').parentElement?.classList.add('bad');
      if (!contact) field('contact').parentElement?.classList.add('bad');
      if (err) err.textContent = 'Please add your name and a phone number or email so Princess can reply.';
      field(name ? 'contact' : 'name').focus();
      return;
    }
    if (err) err.textContent = '';
    const facialText = options.find((o) => o.v === facial.value)?.t ?? '';
    const time = field<HTMLSelectElement>('time').value;
    const note = field<HTMLTextAreaElement>('note').value.trim();
    const message = `Hello Princess, I would like to book ${facialText} for ${concern.value}. I am usually free ${time}. My name is ${name} and the best way to reach me is ${contact}.${note ? ` ${note}` : ''}`;

    let ok = true;
    if (endpoint) {
      const submit = form.querySelector<HTMLButtonElement>('[type="submit"]');
      submit?.setAttribute('disabled', '');
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, contact, facial: facialText, concern: concern.value, time, note, message }),
        });
        ok = res.ok;
      } catch {
        ok = false;
      }
      submit?.removeAttribute('disabled');
    }
    if (!ok) {
      if (err) err.textContent = 'That did not send. Please try again, or message ILÉ IFÉ on Instagram.';
      return;
    }
    const thanks = root.querySelector('[data-thanks]');
    const summary = root.querySelector('[data-summary]');
    const demo = root.querySelector<HTMLElement>('[data-demo]');
    if (thanks) thanks.textContent = `Thank you, ${name.split(' ')[0]}.`;
    if (summary) summary.textContent = `Princess will reply to ${contact} to confirm a time for ${facialText}.`;
    if (demo) demo.hidden = !!endpoint;
    section?.classList.add('sent');
    root.querySelector<HTMLElement>('[data-done]')?.focus?.();
  });
  root.querySelector('[data-again]')?.addEventListener('click', () => section?.classList.remove('sent'));
}
