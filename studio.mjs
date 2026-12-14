import {normalizeHex, contrastRatio, levels, displayRatio} from './contrast.mjs';
const get = id => document.getElementById(id);
const fg = get('fg'), bg = get('bg');
const preview = get('preview'), css = get('css'), copyStatus = get('copy-status');

function read(input){
  const color = normalizeHex(input.value);
  input.setAttribute('aria-invalid', String(!color));
  get(input.id + '-error').textContent = color ? '' : 'Use 3 or 6 hex digits.';
  if(color) get(input.id + '-picker').value = color.toLowerCase();
  return color;
}

function render(){
  const text = read(fg), surface = read(bg);
  const valid = Boolean(text && surface);
  for (const id of ['scores','preview','export']) get(id).hidden = !valid;
  get('swap').disabled = !valid;
  copyStatus.textContent = '';
  if(!valid){
    get('ratio').textContent = '—';
    get('summary').textContent = 'Choose two valid colors to compare.';
    return;
  }
  const ratio = contrastRatio(text,surface);
  get('ratio').textContent = displayRatio(ratio);
  get('summary').textContent = 'Pass or fail is evaluated before display rounding.';
  for (const [id,pass] of Object.entries(levels(ratio))){
    const element = get(id);
    element.className = pass ? 'pass' : 'fail';
    element.textContent = pass ? 'Pass' : 'Fail';
  }
  preview.style.color = text;
  preview.style.backgroundColor = surface;
  css.value = ':root {\n  --text-color: '+text+';\n  --background-color: '+surface+';\n}';
}

for (const input of [fg,bg]){
  input.addEventListener('input',render);
  get(input.id+'-picker').addEventListener('input',({currentTarget})=>{
    input.value = currentTarget.value.toUpperCase();
    render();
  });
}
get('swap').addEventListener('click',()=>{
  [fg.value,bg.value] = [normalizeHex(bg.value),normalizeHex(fg.value)];
  render();
});
get('copy').addEventListener('click', async ()=>{
  const value = css.value;
  try{
    await navigator.clipboard.writeText(value);
    if(css.value === value && !get('export').hidden) copyStatus.textContent = 'CSS copied.';
  }catch{
    if(css.value !== value || get('export').hidden) return;
    css.focus();
    css.select();
    copyStatus.textContent = 'CSS selected. Use your device’s copy command.';
  }
});
render();
