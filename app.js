(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const input = $('#sourceText'), output = $('#resultText');
  const toast = message => { $('#toastText').textContent=message; bootstrap.Toast.getOrCreateInstance($('#appToast'),{delay:1700}).show(); };
  const getText = () => input.value;
  const setResult = (text, label='Transformation complete') => {
    output.value=text; $('#resultStatus').textContent=label; $('#resultChars').textContent=`${text.length.toLocaleString()} characters`;
    updateStats(); $$('.tool-btn').forEach(b=>b.classList.remove('active'));
  };
  const updateStats = () => {
    const t=getText(), trimmed=t.trim(), words=trimmed?trimmed.split(/\s+/u).length:0;
    $('#wordCount').textContent=words.toLocaleString();
    $('#charCount').textContent=t.length.toLocaleString();
    $('#noSpaceCount').textContent=t.replace(/\s/g,'').length.toLocaleString();
    $('#lineCount').textContent=(t? t.split(/\r\n|\r|\n/).length:0).toLocaleString();
    $('#readTime').textContent=words?`${Math.max(1,Math.ceil(words/200))} min`:'0 min';
    $('#inputStatus').textContent=t.length?`${t.length.toLocaleString()} characters ready`:'Ready for your text';
  };
  const requireText = () => { if(!getText()){toast('Please enter some text first');input.focus();return false;}return true; };
  const titleCase = t => t.toLocaleLowerCase().replace(/(^|[\s\-_/([{])([\p{L}\p{N}])/gu,(_,a,b)=>a+b.toLocaleUpperCase());
  const sentenceCase = t => {
    let lower=t.toLocaleLowerCase();
    return lower.replace(/(^\s*[“"'(\[]*|[.!?]\s+[“"'(\[]*)([\p{L}\p{N}])/gu,(_,a,b)=>a+b.toLocaleUpperCase());
  };
  const transform = tool => {
    if(!requireText())return;
    const t=getText(), lines=t.split(/\r\n|\r|\n/); let result=t, label='Transformation complete';
    switch(tool){
      case 'upper': result=t.toLocaleUpperCase();label='Converted to uppercase';break;
      case 'lower': result=t.toLocaleLowerCase();label='Converted to lowercase';break;
      case 'title': result=titleCase(t);label='Converted to title case';break;
      case 'sentence': result=sentenceCase(t);label='Converted to sentence case';break;
      case 'toggle': result=[...t].map(c=>c===c.toLocaleUpperCase()?c.toLocaleLowerCase():c.toLocaleUpperCase()).join('');label='Letter case toggled';break;
      case 'trim': result=lines.map(x=>x.trim()).join('\n').trim();label='Leading and trailing spaces removed';break;
      case 'spaces': result=t.replace(/[ \t]{2,}/g,' ').replace(/\s*\n\s*/g,'\n').trim();label='Extra spaces cleaned';break;
      case 'blank': result=lines.filter(x=>x.trim()!=='').join('\n');label='Blank lines removed';break;
      case 'duplicates': {const seen=new Set();result=lines.filter(line=>{const key=line.trim();if(seen.has(key))return false;seen.add(key);return true;}).join('\n');label='Duplicate lines removed';break;}
      case 'sort': result=lines.sort((a,b)=>a.localeCompare(b,undefined,{sensitivity:'base',numeric:true})).join('\n');label='Lines sorted A to Z';break;
      case 'reverse': result=lines.reverse().join('\n');label='Line order reversed';break;
      case 'reverseText': result=[...t].reverse().join('');label='Text reversed';break;
      case 'removePunct': result=t.replace(/[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~،؛؟۔…]/g,'');label='Punctuation removed';break;
      case 'number': result=lines.map((line,i)=>`${i+1}. ${line}`).join('\n');label='Lines numbered';break;
      case 'dedent': {const nonEmpty=lines.filter(x=>x.trim());const min=nonEmpty.length?Math.min(...nonEmpty.map(x=>(x.match(/^[ \t]*/)||[''])[0].length)):0;result=lines.map(x=>x.slice(min)).join('\n');label='Common indentation removed';break;}
      default:return;
    }
    setResult(result,label);toast(label);
  };
  $$('.tool-btn').forEach(btn=>btn.addEventListener('click',()=>{transform(btn.dataset.tool);btn.classList.add('active');}));
  const replaceAll = () => {
    if(!requireText())return;
    const find=$('#findText').value, replacement=$('#replaceText').value;
    if(!find){toast('Enter the text you want to find');$('#findText').focus();return;}
    const escaped=find.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const flags=$('#caseSensitive').checked?'g':'gi';
    const regex=new RegExp(escaped,flags), matches=getText().match(regex);
    const result=getText().replace(regex,()=>replacement);
    setResult(result,`${matches?matches.length:0} replacement(s) made`);toast(`${matches?matches.length:0} replacement(s) made`);
  };
  $('#replaceBtn').addEventListener('click',replaceAll);
  $('#copyBtn').addEventListener('click',async()=>{if(!output.value){toast('There is no result to copy');return;}try{await navigator.clipboard.writeText(output.value);toast('Result copied to clipboard');}catch{output.select();document.execCommand('copy');toast('Result copied');}});
  $('#downloadBtn').addEventListener('click',()=>{if(!output.value){toast('There is no result to download');return;}const blob=new Blob([output.value],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='gstextmorph-result.txt';a.click();URL.revokeObjectURL(url);toast('Text file downloaded');});
  $('#clearBtn').addEventListener('click',()=>{input.value='';output.value='';updateStats();$('#resultStatus').textContent='Waiting for a transformation';$('#resultChars').textContent='0 characters';toast('Editor cleared');input.focus();});
  $('#sampleBtn').addEventListener('click',()=>{input.value='  Welcome to GSTextMorph!  \n\nThis is a SAMPLE paragraph. It has   extra spaces.\n\napple\nBanana\napple\n\nMake your text WORK SMARTER.';updateStats();toast('Sample text loaded');});
  input.addEventListener('input',updateStats);
  output.addEventListener('input',()=>{$('#resultStatus').textContent='Result edited manually';$('#resultChars').textContent=`${output.value.length.toLocaleString()} characters`;});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();const active=$('.tool-btn.active');transform(active?active.dataset.tool:'spaces');}});
  $('#themeBtn').addEventListener('click',()=>{const next=document.body.dataset.theme==='dark'?'light':'dark';document.body.dataset.theme=next;localStorage.setItem('gstextmorph-theme',next);$('#themeBtn i').className=next==='light'?'icon icon-moon':'icon icon-sun-moon';});
  if(localStorage.getItem('gstextmorph-theme')==='light')$('#themeBtn').click();
  updateStats();
})();