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
    const key=(window.CONFIG&&CONFIG.web3forms)||'';
    let ok=false,msg='';
    if(key){
      // Web3Forms: delivers straight to the Gmail inbox the key was created with
      const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:key,subject:'New project inquiry from '+d.name,from_name:'Portfolio website',name:d.name,email:d.email,project_type:d.type,budget:d.budget,message:d.message,botcheck:''})});
      const j=await r.json().catch(()=>({}));ok=r.ok&&j.success===true;msg=j.message||'';
    }else{
      // fallback: FormSubmit (needs a one-time activation link sent to your Gmail)
      const r=await fetch('https://formsubmit.co/ajax/'+encodeURIComponent(to),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...d,_subject:'New project inquiry from '+d.name,_template:'table',_captcha:'false'})});
      const j=await r.json().catch(()=>({}));ok=r.ok&&String(j.success)==='true';msg=j.message||'';
    }
    if(!ok){console.error('Contact form error:',msg);throw new Error(msg)}
    form.reset();say(`Thanks, ${first}! Your message has been sent.`,true);
  }catch(err){
    say('Sorry, your message was not sent'+(err.message?' ('+err.message+')':'')+'. Please email me directly at '+to+'.',false);
  }
  send.disabled=false;send.textContent='Send message';
});
