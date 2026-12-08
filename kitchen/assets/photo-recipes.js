(() => {
  'use strict';
  const scriptURL = document.currentScript.src;
  const $ = id => document.getElementById(id);
  if (!$('photo-picker') || typeof kitchenRecipeData === 'undefined') return;
  const {ingredients} = kitchenRecipeData;
  const core = KitchenPhotoRecipes, matcher = KitchenFinder.createMatcher(kitchenRecipeData);
  const ordered = Object.entries(ingredients).sort((a,b) => a[1].name.localeCompare(b[1].name));
  const rows = new Map(); let nextRow = 0, imageData = '', worker, runId = 0, timeout, idleTimeout, selectionId = 0;
  let confirmed = false, filter = 'ready';
  const labels = {ready:'No shopping', one:'Just 1 more', mentsuyu:'Just add mentsuyu'};
  function el(tag, text, className) {
    const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node;
  }
  function invalidate() { confirmed=false; $('photo-results').hidden=true; $('photo-confirm').textContent='Find my recipes'; }
  function stopWorker() { clearTimeout(timeout); clearTimeout(idleTimeout); worker?.terminate(); worker=null; }
  function finish() { clearTimeout(timeout); $('photo-analyze').disabled=false; $('photo-cancel').hidden=true; $('photo-progress').hidden=true; }
  function showReview() { $('photo-review').hidden=false; $('photo-review-status').textContent='Check the names, choose any uncertain types, and add anything the photo missed.'; }
  function addRow(key = '', guess = '', score) {
    if (key && [...rows.values()].some(row => row.select.value === key)) return;
    showReview(); invalidate();
    const id = ++nextRow, box=el('div','','photo-ingredient-row');
    if (Number.isFinite(score)) box.dataset.confidence=score.toFixed(3);
    const label=el('label',guess || 'Ingredient'); label.htmlFor='photo-item-'+id;
    const select=el('select'); select.id=label.htmlFor; select.setAttribute('aria-label',guess || 'Choose ingredient');
    const empty=el('option','Choose the ingredient / type'); empty.value=''; select.append(empty);
    for (const [value, item] of ordered) { const option=el('option',item.name); option.value=value; select.append(option); }
    select.value=key; select.addEventListener('change',()=>{label.textContent=ingredients[select.value]?.name || guess || 'Ingredient';invalidate();});
    const remove=el('button','Remove'); remove.type='button'; remove.setAttribute('aria-label','Remove '+(guess || ingredients[key]?.name || 'ingredient'));
    remove.addEventListener('click',()=>{box.remove();rows.delete(id);invalidate();});
    box.append(label,select,remove); $('photo-ingredients').append(box); rows.set(id,{box,select});
  }
  function render(selectFirst = false) {
    if (!confirmed) return;
    const pantry=new Set([...rows.values()].map(row=>row.select.value).filter(Boolean));
    if ($('photo-rice').checked) pantry.add('rice');
    if ($('photo-mentsuyu').checked) pantry.add('mentsuyu');
    const buckets=core.classify(kitchenRecipeData,pantry,$('photo-staples').checked);
    if (selectFirst === true && !buckets[filter].length) filter=['ready','one','mentsuyu'].find(key=>buckets[key].length) || 'ready';
    document.querySelectorAll('[data-photo-filter]').forEach(button=>{
      const key=button.dataset.photoFilter; button.textContent=labels[key]+' ('+buckets[key].length+')'; button.setAttribute('aria-pressed',String(key===filter));
    });
    const matches=buckets[filter]; $('photo-result-list').replaceChildren();
    $('photo-result-status').textContent=matches.length ? matches.length+' '+(matches.length===1?'idea':'ideas')+' from the recipes already in this Kitchen.' : 'No matches in this group yet. Try another group or edit your ingredients.';
    for (const match of matches) {
      const card=el('article','','photo-recipe-card'); const image=el('img'); image.src='../assets/'+match.recipe.image; image.alt='';image.loading='lazy';
      const copy=el('div');copy.append(el('p',match.recipe.label,'meta'),el('h3',match.recipe.title));
      if (match.missing.length) {
        const names=match.missing.map(item=>typeof item==='string'?ingredients[item].name:item.name);
        copy.append(el('p','Buy: '+names.join(', '),'photo-buy'));
      } else copy.append(el('p','All listed ingredients matched.','photo-matched'));
      if (match.note) copy.append(el('p',match.note,'meta'));
      if (match.optional) copy.append(el('p',match.optional,'meta'));
      const link=el('a','Open the recipe'); link.href='../'+match.recipe.path; copy.append(link);
      if (filter==='mentsuyu') {const buy=el('a','See the bottle and U.S. buying guide','photo-bottle-link');buy.href='../one-bottle/#the-bottle';copy.append(buy);}
      card.append(image,copy);$('photo-result-list').append(card);
    }
    $('photo-confirmed-ingredients').textContent='You confirmed: '+[...pantry].map(key=>ingredients[key].name).join(', ')+($('photo-staples').checked?' · salt and cooking oil':'');
    $('photo-results').hidden=false;
  }
  function applyDetections(hits) {
    const guesses=core.detectionsToRows(hits); rows.clear();$('photo-ingredients').replaceChildren();
    for (const item of guesses) addRow(item.key.startsWith('?')?'':item.key,item.name,item.score);
    showReview();
    $('photo-review-status').textContent=guesses.length?'These are suggestions, not confirmed ingredients. Correct or remove each item before finding recipes.':'No ingredients were confidently recognized. You can add the ingredients yourself below.';
    $('photo-model-status').textContent=guesses.length?'Recognition finished. Check the ingredients below.':'Recognition finished without a confident match.';
    $('photo-review').scrollIntoView({behavior:'smooth',block:'start'});
  }
  async function loadPhoto(file, sample=false) {
    const selection=++selectionId; runId++;stopWorker();finish();invalidate();imageData='';$('photo-preview').removeAttribute('src');$('photo-preview-wrap').hidden=true;$('photo-analyze').hidden=true;$('photo-clear-image').hidden=true;
    if (file.size>12*1024*1024) {$('photo-file-status').textContent='Choose a photo smaller than 12 MB.';return;}
    runId++;stopWorker();finish();invalidate();$('photo-file-status').textContent='Opening your photo…';
    const url=URL.createObjectURL(file), image=new Image();
    try {
      image.src=url;await image.decode();if(selection!==selectionId)return;
      if (!image.naturalWidth || image.naturalWidth*image.naturalHeight>40_000_000) throw new Error('size');
      const scale=Math.min(1,1024/Math.max(image.naturalWidth,image.naturalHeight));
      const canvas=document.createElement('canvas');canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);imageData=canvas.toDataURL('image/jpeg',0.85);
      $('photo-preview').src=imageData;$('photo-preview').alt=sample?'AI-generated sample ingredients: eggs, onions, carrots and potatoes.':'Your selected ingredient photo.';
      $('photo-preview-wrap').hidden=false;$('photo-analyze').hidden=false;$('photo-analyze').disabled=false;
      $('photo-file-status').textContent=sample?'Sample image selected. Run recognition to see its suggestions. The sample is AI-generated.':'Photo ready. Recognition stays on this device.';
      $('photo-model-status').textContent='';$('photo-clear-image').hidden=false;
    } catch (_) {if(selection!==selectionId)return;imageData='';$('photo-preview-wrap').hidden=true;$('photo-analyze').hidden=true;$('photo-file-status').textContent='This photo could not be opened. Try JPEG, PNG or WebP, or enter ingredients below.';}
    finally {URL.revokeObjectURL(url);}
  }
  $('photo-picker').addEventListener('change',()=>{const file=$('photo-picker').files?.[0];if(file)loadPhoto(file);});
  $('photo-sample').addEventListener('click',async()=>{try{const r=await fetch('../assets/photo-recipes-sample.jpg');if(!r.ok)throw Error();await loadPhoto(await r.blob(),true);}catch(_){$('photo-file-status').textContent='The sample photo could not load. Choose a photo or enter ingredients.';}});
  $('photo-manual').addEventListener('click',()=>{showReview();$('photo-entry').focus();$('photo-review').scrollIntoView({behavior:'smooth'});});
  $('photo-clear-image').addEventListener('click',()=>{selectionId++;runId++;stopWorker();finish();imageData='';$('photo-preview').removeAttribute('src');$('photo-preview-wrap').hidden=true;$('photo-analyze').hidden=true;$('photo-clear-image').hidden=true;$('photo-picker').value='';$('photo-file-status').textContent='Photo removed from this page.';$('photo-model-status').textContent='';});
  $('photo-analyze').addEventListener('click',()=>{
    if (!imageData) return; const id=++runId; invalidate();$('photo-analyze').disabled=true;$('photo-cancel').hidden=false;$('photo-progress').hidden=true;
    try {
      if (!worker) {
        worker=new Worker(new URL('photo-recognition-worker.js?v=20261208-photo',scriptURL),{type:'module'});
        worker.onmessage=event=>{
          const m=event.data;if(m.id!==runId)return;
          if(m.type==='status'){$('photo-model-status').textContent=m.text;}
          if(m.type==='progress'){$('photo-progress').hidden=false;$('photo-progress').value=m.percent;$('photo-model-status').textContent='Downloading the recognition model: '+m.percent+'%';}
          if(m.type==='error'){finish();$('photo-model-status').textContent=m.text;stopWorker();showReview();}
          if(m.type==='result'){finish();applyDetections(m.detections);idleTimeout=setTimeout(stopWorker,120000);}
        };
        worker.onerror=()=>{finish();stopWorker();$('photo-model-status').textContent='Recognition could not start in this browser. You can enter ingredients below.';showReview();};
      }
      clearTimeout(idleTimeout);worker.postMessage({id,image:imageData,labels:core.candidates.map(x=>x.label)});
      $('photo-model-status').textContent='Starting private, on-device recognition…';
      timeout=setTimeout(()=>{runId++;stopWorker();finish();$('photo-model-status').textContent='Recognition took too long on this connection or device. Try again or enter ingredients below.';showReview();},240000);
    } catch (_) {finish();stopWorker();$('photo-model-status').textContent='Photo recognition is not available in this browser. Enter ingredients below.';showReview();}
  });
  $('photo-cancel').addEventListener('click',()=>{runId++;stopWorker();finish();$('photo-model-status').textContent='Recognition canceled. You can still enter ingredients.';showReview();});
  for (const [,item] of ordered) {const option=el('option');option.value=item.name;$('photo-entry-options').append(option);}
  $('photo-add-form').addEventListener('submit',event=>{
    event.preventDefault();const parsed=matcher.parse($('photo-entry').value);parsed.keys.forEach(key=>addRow(key,ingredients[key].name));
    $('photo-add-status').textContent=parsed.unknown.length?'Not in this recipe collection: '+parsed.unknown.join(', ')+'. Choose a name from the suggestions.':'';
    $('photo-entry').value=parsed.unknown.join(', ');
  });
  $('photo-confirm').addEventListener('click',()=>{
    if ([...rows.values()].some(row=>!row.select.value)) {$('photo-review-status').textContent='Choose a type for every uncertain item, or remove it.';[...rows.values()].find(row=>!row.select.value).select.focus();return;}
    if (!rows.size&&!$('photo-rice').checked&&!$('photo-mentsuyu').checked) {$('photo-review-status').textContent='Add at least one ingredient first.';return;}
    confirmed=true;render(true);$('photo-results').scrollIntoView({behavior:'smooth'});
  });
  ['photo-staples','photo-rice','photo-mentsuyu'].forEach(id=>$(id).addEventListener('change',render));
  document.querySelectorAll('[data-photo-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.photoFilter;render();}));
  window.addEventListener('pagehide',stopWorker);
})();
