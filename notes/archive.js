'use strict';
const query=document.querySelector('#query');
const topic=document.querySelector('#topic');
const year=document.querySelector('#year');
const rows=[...document.querySelectorAll('#articles>li')];
const normalize=s=>s.normalize('NFKC').toLocaleLowerCase();
function filter(){
  const words=normalize(query.value).trim().split(/\s+/).filter(Boolean);
  let count=0;
  for(const row of rows){
    const visible=(!topic.value||row.dataset.topic===topic.value)&&(!year.value||row.dataset.year===year.value)&&words.every(word=>normalize(row.textContent).includes(word));
    row.hidden=!visible;
    if(visible)count++;
  }
  document.querySelector('#count').textContent=count+'本を表示 / 全256本';
  document.querySelector('#empty').hidden=count!==0;
}
query.addEventListener('input',filter);
topic.addEventListener('change',filter);
year.addEventListener('change',filter);
