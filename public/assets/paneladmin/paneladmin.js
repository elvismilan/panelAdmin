(function () {
'use strict';
var PALETTES = 6;
function store(key, value) {
try {
if (value === null) {
window.localStorage.removeItem(key);
} else {
window.localStorage.setItem(key, value);
}
} catch (e) {
}
}
function stored(key) {
try {
return window.localStorage.getItem(key);
} catch (e) {
return null;
}
}
function each(selector, callback, root) {
Array.prototype.forEach.call((root || document).querySelectorAll(selector), callback);
}
function applyPalette(number) {
var root = document.documentElement;
var valid = /^[1-9]\d*$/.test(String(number)) && Number(number) <= PALETTES;
if (valid && String(number) !== '1') {
root.style.setProperty('--pa-primary', 'var(--pa-palette-' + number + ')');
root.style.setProperty('--pa-secondary', 'var(--pa-palette-' + number + '-secondary)');
} else {
root.style.removeProperty('--pa-primary');
root.style.removeProperty('--pa-secondary');
}
each('[data-pa-palette]', function (button) {
button.setAttribute('aria-pressed', button.getAttribute('data-pa-palette') === String(valid ? number : '1') ? 'true' : 'false');
});
}
var TOGGLES = {
dark: { key: 'pa-dark', bodyClass: 'dark-only' },
glass: { key: 'pa-glass', bodyClass: 'glass-active' }
};
function applyToggle(name, enabled) {
document.body.classList.toggle(TOGGLES[name].bodyClass, enabled);
each('[data-pa-toggle="' + name + '"]', function (button) {
button.setAttribute('aria-pressed', enabled ? 'true' : 'false');
});
}
function followColorStylesheet() {
var link = document.getElementById('color');
if (!link || link.tagName !== 'LINK') {
return;
}
function apply() {
var match = /color-(\d+)\.css/.exec(link.getAttribute('href') || '');
var number = match && Number(match[1]) <= PALETTES ? match[1] : '1';
[['--pa-primary', 'primary', ''], ['--pa-secondary', 'secondary', '-secondary']].forEach(function (token) {
var color = stored(token[1]);
var valid = stored('color') && /^#[0-9a-f]{3,8}$/i.test(color || '');
document.documentElement.style.setProperty(token[0], valid ? color : 'var(--pa-palette-' + number + token[2] + ')');
});
}
apply();
new MutationObserver(apply).observe(link, { attributes: true, attributeFilter: ['href'] });
}
function initPreferences() {
applyPalette(stored('pa-palette') || '1');
followColorStylesheet();
Object.keys(TOGGLES).forEach(function (name) {
applyToggle(name, stored(TOGGLES[name].key) === 'on');
});
document.addEventListener('click', function (event) {
var palette = event.target.closest('[data-pa-palette]');
if (palette) {
event.preventDefault();
var number = palette.getAttribute('data-pa-palette');
store('pa-palette', number === '1' ? null : number);
applyPalette(number);
return;
}
if (event.target.closest('[data-pa-fullscreen]')) {
event.preventDefault();
if (document.fullscreenElement) {
document.exitFullscreen();
} else if (document.documentElement.requestFullscreen) {
document.documentElement.requestFullscreen();
}
return;
}
var toggle = event.target.closest('[data-pa-toggle]');
if (toggle && TOGGLES[toggle.getAttribute('data-pa-toggle')]) {
event.preventDefault();
var name = toggle.getAttribute('data-pa-toggle');
var enabled = !document.body.classList.contains(TOGGLES[name].bodyClass);
store(TOGGLES[name].key, enabled ? 'on' : 'off');
applyToggle(name, enabled);
}
});
}
function initPasswordToggles() {
document.addEventListener('click', function (event) {
var button = event.target.closest('[data-pa-password-toggle]');
if (!button) {
return;
}
var wrapper = button.closest('.pa-password');
var input = wrapper ? wrapper.querySelector('input') : null;
if (!input) {
return;
}
var show = input.type === 'password';
input.type = show ? 'text' : 'password';
button.setAttribute('aria-pressed', show ? 'true' : 'false');
button.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
var icon = button.querySelector('i');
if (icon) {
icon.className = show ? 'fa fa-eye-slash' : 'fa fa-eye';
}
});
}
function initUploads() {
each('[data-pa-upload]', function (wrapper) {
var input = wrapper.querySelector('input[type="file"]');
var preview = wrapper.querySelector('.pa-upload__preview');
var remove = wrapper.querySelector('[data-pa-upload-remove]');
if (!input || !preview) {
return;
}
var original = preview.innerHTML;
input.addEventListener('change', function () {
var file = input.files && input.files[0];
if (!file || !/^image\//.test(file.type)) {
preview.innerHTML = original;
return;
}
var reader = new FileReader();
reader.onload = function () {
var image = document.createElement('img');
image.alt = 'Vista previa';
image.src = String(reader.result);
preview.innerHTML = '';
preview.appendChild(image);
};
reader.readAsDataURL(file);
if (remove) {
remove.checked = false;
}
});
if (remove) {
remove.addEventListener('change', function () {
preview.classList.toggle('opacity-50', remove.checked);
});
}
});
}
function initIconPickers() {
each('[data-pa-icon-picker]', function (picker) {
var input = picker.querySelector('[data-pa-icon-input]');
var preview = picker.querySelector('[data-pa-icon-preview] i');
var filter = picker.querySelector('[data-pa-icon-filter]');
if (!input) {
return;
}
function select(value) {
input.value = value;
if (preview) {
preview.className = value;
}
each('[data-pa-icon]', function (option) {
option.setAttribute('aria-pressed', option.getAttribute('data-pa-icon') === value ? 'true' : 'false');
}, picker);
}
picker.addEventListener('click', function (event) {
var option = event.target.closest('[data-pa-icon]');
if (option) {
event.preventDefault();
select(option.getAttribute('data-pa-icon'));
}
});
input.addEventListener('input', function () {
select(input.value.trim());
});
if (filter) {
filter.addEventListener('input', function () {
var term = filter.value.trim().toLowerCase();
each('[data-pa-icon]', function (option) {
option.classList.toggle('pa-hidden', term !== '' && option.getAttribute('data-pa-icon').indexOf(term) === -1);
}, picker);
});
}
select(input.value.trim());
});
}
function initTypeFields() {
each('[data-pa-type]', function (select) {
function update() {
each('[data-pa-types]', function (field) {
var shown = field.getAttribute('data-pa-types').split(' ').indexOf(select.value) !== -1;
field.classList.toggle('pa-hidden', !shown);
}, select.form);
}
select.addEventListener('change', update);
update();
});
}
function initCheckGroups() {
var boxes = 'input[type="checkbox"][name]';
function sync() {
each('[data-pa-check-all]', function (all) {
var scope = all.closest('[data-pa-check-scope]');
var total = scope.querySelectorAll(boxes).length;
all.checked = total > 0 && scope.querySelectorAll(boxes + ':checked').length === total;
});
}
function set(control, value) {
each(boxes, function (box) {
box.checked = value;
}, control.closest('[data-pa-check-scope]'));
sync();
}
each('[data-pa-check], [data-pa-check-all]', function (control) {
control.hidden = false;
});
document.addEventListener('click', function (event) {
var button = event.target.closest('[data-pa-check]');
if (button) {
set(button, button.getAttribute('data-pa-check') === '1');
}
});
document.addEventListener('change', function (event) {
var input = event.target;
if (input.matches && input.matches('[data-pa-check-all]')) {
set(input, input.checked);
} else if (input.closest && input.closest('[data-pa-check-scope]')) {
sync();
}
});
}
function initUserForm() {
var select = document.querySelector('[data-pa-user-person]');
if (!select) {
return;
}
var form = select.form;
var password = form.querySelector('[name="usu_password"]');
var confirm = form.querySelector('[name="confirm_password"]');
var help = form.querySelector('[data-pa-user-mode]');
function update() {
var option = select.options[select.selectedIndex];
var email = option ? (option.getAttribute('data-email') || '').trim() : '';
var invite = email !== '';
[password, confirm].forEach(function (input) {
if (!input) {
return;
}
input.required = !invite;
var group = input.closest('[data-pa-password-group]');
var label = group ? group.querySelector('label') : null;
if (label) {
label.classList.toggle('pa-required', !invite);
}
});
if (help) {
if (invite) {
help.textContent = 'La persona tiene correo (' + email + '): si dejas la contraseña vacía, se le enviará un enlace para que la defina.';
} else {
help.textContent = select.value === '' ? '' : 'La persona no tiene correo: escribe la contraseña del usuario.';
}
}
}
select.addEventListener('change', update);
update();
}
function initDatepickers() {
var $ = window.jQuery;
if (!$ || !$.fn || !$.fn.datepicker || !$.fn.datepicker.language) {
return;
}
each('input[data-pa-datepicker]', function (input) {
var value = input.value;
var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
input.type = 'text';
input.value = value;
input.placeholder = 'aaaa-mm-dd';
var picker = $(input).datepicker({
language: $.fn.datepicker.language.es ? 'es' : 'en',
dateFormat: 'yyyy-mm-dd',
autoClose: true,
toggleSelected: false
}).data('datepicker');
if (picker && parts) {
picker.selectDate(new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])));
}
});
}
function initDropzones() {
each('[data-pa-dropzone]', function (wrapper) {
var input = wrapper.querySelector('input[type="file"]');
var zone = wrapper.querySelector('[data-pa-zone]');
var empty = wrapper.querySelector('[data-pa-zone-empty]');
var image = wrapper.querySelector('[data-pa-zone-image]');
var pick = wrapper.querySelector('[data-pa-zone-pick]');
var clear = wrapper.querySelector('[data-pa-zone-clear]');
var name = wrapper.querySelector('[data-pa-zone-name]');
var remove = wrapper.querySelector('[data-pa-zone-remove]');
if (!input || !zone || !empty || !image || !pick || !clear || !name) {
return;
}
var current = image.getAttribute('src') || '';
var currentName = name.textContent;
function show(source) {
if (source) {
image.src = source;
} else {
image.removeAttribute('src');
}
image.hidden = !source;
empty.hidden = !!source;
}
function refresh() {
var file = input.files && input.files[0];
if (file) {
if (remove) {
remove.checked = false;
}
name.textContent = file.name + ' (' + Math.max(1, Math.round(file.size / 1024)) + ' KB)';
clear.hidden = false;
if (!/^image\//.test(file.type)) {
show('');
return;
}
var reader = new FileReader();
reader.onload = function () {
if (input.files && input.files[0] === file) {
show(String(reader.result));
}
};
reader.readAsDataURL(file);
return;
}
var removed = !!remove && remove.checked;
show(removed ? '' : current);
name.textContent = removed ? 'La imagen se quitará al guardar.' : currentName;
clear.hidden = removed || !current;
}
input.classList.add('pa-hidden');
pick.hidden = false;
if (remove) {
remove.closest('[data-pa-zone-remove-group]').classList.add('pa-hidden');
}
zone.classList.add('pa-dropzone__zone--active');
input.addEventListener('change', refresh);
[zone, pick].forEach(function (control) {
control.addEventListener('click', function () {
input.click();
});
});
clear.addEventListener('click', function () {
if (input.files && input.files[0]) {
input.value = '';
} else if (remove) {
remove.checked = true;
}
refresh();
pick.focus();
});
['dragenter', 'dragover'].forEach(function (type) {
zone.addEventListener(type, function (event) {
event.preventDefault();
zone.classList.add('pa-dropzone__zone--over');
});
});
zone.addEventListener('dragleave', function () {
zone.classList.remove('pa-dropzone__zone--over');
});
zone.addEventListener('drop', function (event) {
event.preventDefault();
zone.classList.remove('pa-dropzone__zone--over');
var file = event.dataTransfer && event.dataTransfer.files[0];
if (!file || !/^image\//.test(file.type)) {
return;
}
var transfer = new window.DataTransfer();
transfer.items.add(file);
input.files = transfer.files;
refresh();
});
refresh();
});
}
function initForms() {
document.addEventListener('submit', function (event) {
var message = event.target.getAttribute && event.target.getAttribute('data-pa-confirm');
if (message && !window.confirm(message)) {
event.preventDefault();
}
});
document.addEventListener('change', function (event) {
if (event.target.matches && event.target.matches('[data-pa-autosubmit]') && event.target.form) {
event.target.form.submit();
}
});
}
function initFlashes() {
each('[data-pa-dismiss]', function (alert) {
var delay = parseInt(alert.getAttribute('data-pa-dismiss'), 10);
if (!(delay > 0)) {
return;
}
window.setTimeout(function () {
alert.classList.remove('show');
window.setTimeout(function () {
if (alert.parentNode) {
alert.parentNode.removeChild(alert);
}
}, 350);
}, delay);
});
}
function initInbox() {
each('[data-pa-inbox]', function (inbox) {
var list = inbox.querySelector('[data-pa-inbox-list]');
var more = inbox.querySelector('[data-pa-inbox-more]');
var status = inbox.querySelector('[data-pa-inbox-status]');
if (!list || !more || !status || !window.fetch || !window.URLSearchParams) {
return;
}
var busy = false;
var failed = false;
var observer = null;
function parse(html) {
return new window.DOMParser().parseFromString(html, 'text/html');
}
function checked(response) {
if (!response.ok) {
throw new Error(String(response.status));
}
return response;
}
function spinner(visible) {
var element = more.querySelector('[data-pa-inbox-loading]');
if (element) {
element.hidden = !visible;
}
}
function append(html, link) {
var page = parse(html);
var end = page.querySelector('[data-pa-inbox-more]');
if (!end) {
throw new Error('Not the inbox');
}
var rows = page.querySelectorAll('[data-pa-inbox-list] > li');
var first = null;
Array.prototype.forEach.call(rows, function (row) {
var added = list.appendChild(document.importNode(row, true));
first = first || added;
});
var next = end.querySelector('[data-pa-inbox-next]');
if (next) {
link.setAttribute('href', next.getAttribute('href'));
} else {
var focused = more.contains(document.activeElement);
more.innerHTML = end.innerHTML;
if (focused && first) {
first.querySelector('a').focus({ preventScroll: true });
}
}
status.textContent = rows.length === 1 ? 'Se cargó 1 notificación más' : 'Se cargaron ' + rows.length + ' notificaciones más';
}
function load() {
var link = more.querySelector('[data-pa-inbox-next]');
if (!link || busy || failed) {
return;
}
busy = true;
spinner(true);
var url = new window.URL(link.href, window.location.href);
url.searchParams.set('fragmento', '1');
window.fetch(url.href, { credentials: 'same-origin' })
.then(checked)
.then(function (response) {
return response.text();
})
.then(function (html) {
append(html, link);
})
.catch(function () {
failed = true;
})
.then(function () {
busy = false;
spinner(false);
if (observer && !failed) {
observer.unobserve(more);
observer.observe(more);
}
});
}
more.addEventListener('click', function (event) {
if (!failed && event.target.closest('[data-pa-inbox-next]')) {
event.preventDefault();
load();
}
});
if (window.IntersectionObserver) {
observer = new window.IntersectionObserver(function (entries) {
if (entries[entries.length - 1].isIntersecting) {
load();
}
}, { rootMargin: '200px' });
observer.observe(more);
}
list.addEventListener('submit', function (event) {
var form = event.target;
var row = form.closest('li');
event.preventDefault();
var data = new window.URLSearchParams(new window.FormData(form));
data.set('fragmento', '1');
window.fetch(form.action, { method: 'POST', body: data, credentials: 'same-origin', headers: { Accept: 'application/json' } })
.then(checked)
.then(function (response) {
return response.json();
})
.then(function (answer) {
var fresh = parse('<ul>' + answer.fila + '</ul>').querySelector('li');
if (!fresh) {
throw new Error('Without the row');
}
var added = document.importNode(fresh, true);
var focused = row.contains(document.activeElement);
row.parentNode.replaceChild(added, row);
if (focused) {
added.querySelector('button').focus({ preventScroll: true });
}
var card = inbox.closest('.card');
var all = card ? card.querySelector('.pa-card-header__form') : null;
if (all) {
all.hidden = answer.noLeidas === 0;
}
status.textContent = added.classList.contains('pa-inbox__item--unread') ? 'Marcada como no leída' : 'Marcada como leída';
})
.catch(function () {
form.submit();
});
});
});
}
function init() {
if (!preferencesReady) {
initPreferences();
}
initPasswordToggles();
initUploads();
initDropzones();
initDatepickers();
initIconPickers();
initTypeFields();
initCheckGroups();
initUserForm();
initForms();
initFlashes();
initInbox();
}
var preferencesReady = false;
if (document.body) {
initPreferences();
preferencesReady = true;
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', init);
} else {
init();
}
})();
