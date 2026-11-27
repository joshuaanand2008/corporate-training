// Practicum 9 - Animated Sequences

document.documentElement.classList.add('js');
const toastEl=document.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');document.body.appendChild(toastEl);
let toastTimer;
function toast(msg){toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2800);}
document.querySelectorAll('.card').forEach(card=>{
  const panel=card.querySelector('.panel');const btn=document.createElement('button');
  btn.type='button';btn.className='btn-more';btn.textContent='Show learning outcomes';
  btn.addEventListener('click',()=>{panel.classList.toggle('open');btn.textContent=panel.classList.contains('open')?'Hide learning outcomes':'Show learning outcomes';});
  card.insertBefore(btn,panel);
});
document.querySelectorAll('.enroll').forEach(link=>{
  link.addEventListener('click',()=>{link.classList.add('pulse');setTimeout(()=>link.classList.remove('pulse'),500);
    toast('Good choice. Fill in the form to confirm your seat for '+link.closest('.card').dataset.title+'.');});
});
