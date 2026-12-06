const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');
const mobileCta = document.querySelector('.mobile-cta');
function closeMenu(returnFocus = false) {
  mobileMenu.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  if (returnFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const opening = mobileMenu.hidden;
  mobileMenu.hidden = !opening;
  menuButton.setAttribute('aria-expanded', String(opening));
  menuButton.setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
});
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  closeMenu();
  const target = document.querySelector(link.hash);
  target.setAttribute('tabindex', '-1');
  target.focus({preventScroll: true});
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileMenu.hidden) closeMenu(true);
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header') && !mobileMenu.hidden) closeMenu();
});
matchMedia('(min-width: 901px)').addEventListener('change', event => {
  if (event.matches) closeMenu();
});

const photoDialog = document.querySelector('#photo-dialog');
const messageDialog = document.querySelector('#message-dialog');
let lastDialogTrigger;
function openDialog(dialog, trigger) {
  lastDialogTrigger = trigger;
  document.body.classList.add('dialog-open');
  dialog.showModal();
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    lastDialogTrigger?.focus({preventScroll: true});
  });
});
document.querySelectorAll('.work-card').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('#enlarged-photo').src = button.dataset.image;
    document.querySelector('#enlarged-photo').alt = button.querySelector('img').alt;
    document.querySelector('#photo-dialog-title').textContent = button.dataset.caption;
    openDialog(photoDialog, button);
  });
});

const form = document.querySelector('#enquiry-form');
const nameField = document.querySelector('#client-name');
const dateField = document.querySelector('#preferred-date');
const detailsField = document.querySelector('#cut-details');
const messagePreview = document.querySelector('#message-preview');
const copyStatus = document.querySelector('#copy-status');
const copyButton = document.querySelector('#copy-message');
function localDateKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
dateField.min = localDateKey();
[nameField, dateField, detailsField].forEach(field => {
  field.addEventListener('input', () => field.setCustomValidity(''));
});
detailsField.addEventListener('input', () => {
  document.querySelector('#character-count').textContent = `${detailsField.value.length} / 800`;
});
form.addEventListener('submit', event => {
  event.preventDefault();
  dateField.min = localDateKey();
  if (nameField.value.trim().length < 2) nameField.setCustomValidity('Please enter your first name.');
  if (detailsField.value.trim().length < 5) detailsField.setCustomValidity('Tell us a little more about the cut or advice you would like.');
  if (dateField.value && dateField.value < dateField.min) dateField.setCustomValidity('Please choose today or a future date.');
  if (!form.reportValidity()) return;
  const intention = new FormData(form).get('intention');
  const dateText = dateField.value
    ? new Date(`${dateField.value}T12:00:00`).toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})
    : 'Flexible — please let me know your availability.';
  messagePreview.value = `Hi Peezy’s Lab! I’m ${nameField.value.trim()} and I’d like to enquire about an appointment.\n\nWhat I have in mind: ${intention}.\n${detailsField.value.trim()}\n\nPreferred date: ${dateText}\n\nCould you confirm the options, price, availability and studio address? Thanks!`;
  copyStatus.textContent = '';
  copyButton.innerHTML = 'Copy message <span aria-hidden="true">+</span>';
  openDialog(messageDialog, form.querySelector('button[type="submit"]'));
});
form.querySelector('button[type="submit"]').disabled = false;
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(messagePreview.value);
    copyButton.innerHTML = 'Message copied <span aria-hidden="true">✓</span>';
    copyStatus.textContent = 'Copied. Open Instagram and paste it into your message.';
  } catch {
    messagePreview.focus();
    messagePreview.select();
    copyStatus.textContent = 'Select and copy the message above, then paste it into Instagram.';
  }
});

const ctaVisibility = {hero: true, enquire: false};
const enquiryObserver = new IntersectionObserver(entries => {
  for (const entry of entries) ctaVisibility[entry.target.id === 'enquire' ? 'enquire' : 'hero'] = entry.isIntersecting;
  const hidden = ctaVisibility.hero || ctaVisibility.enquire;
  mobileCta.classList.toggle('is-hidden', hidden);
  mobileCta.tabIndex = hidden ? -1 : 0;
}, {threshold: 0});
enquiryObserver.observe(document.querySelector('#enquire'));
enquiryObserver.observe(document.querySelector('.hero-copy .button'));
