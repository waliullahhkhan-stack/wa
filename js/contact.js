const form=$('#cform'),st=$('.status'),send=$('button[type=submit]',form);
function say(text,ok){st.className=ok?'status ok':'status';st.textContent=text;st.scrollIntoView({block:'nearest',behavior:'smooth'})}
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!form.reportValidity())return;
  const d=Object.fromEntries(new FormData(form));const to=form.dataset.mail,first=d.name.trim().split(' ')[0];
  if(d._honey)return;
  // a page opened from your computer cannot send email, so it only previews the result
  if(location.protocol==='file:'){form.reset();say(`Success (preview only), ${first}! Nothing was sent. Messages are delivered after the website is uploaded.`,true);return}
  send.disabled=true;send.textContent='Sending…';st.textContent='';
  try{
    const r=await fetch('https://formsubmit.co/ajax/'+encodeURIComponent(to),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...d,_subject:'New project inquiry from '+d.name,_template:'table',_captcha:'false'})});
    const j=await r.json();
    if(!r.ok||String(j.success)!=='true')throw new Error();
    form.reset();say(`Thanks, ${first}! Your message has been sent.`,true);
  }catch{
    say('Sorry, your message was not sent. Please email me directly at '+to+'.',false);
  }
  send.disabled=false;send.textContent='Send message';
});
