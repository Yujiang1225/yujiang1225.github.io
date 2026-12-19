/* Resume contents live only in the local workspace.json. */
(function(root){
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const inline=s=>escape(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
  function body(content){return String(content||'').split('\n').filter(x=>x.trim()).map(line=>{
    if(line.startsWith('### ')){
      const value=line.slice(4),parts=value.split('｜'),last=parts.at(-1);
      if(parts.length>1&&/^\d{4}/.test(last))return `<h3 class="project-heading"><span>${inline(parts.slice(0,-1).join('｜'))}</span><span class="entry-date">${inline(last)}</span></h3>`;
      return `<h3>${inline(value)}</h3>`;
    }
    if(line.startsWith('## '))return `<h2>${inline(line.slice(3))}</h2>`;
    if(line.startsWith('- '))return `<p class="point">${inline(line.slice(2))}</p>`;
    return `<p>${inline(line)}</p>`;
  }).join('')}
  function html(r){const p=r.identity||{};return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${escape(r.name)}</title><style>
  @page{size:A4;margin:0}*{box-sizing:border-box}html{font-size:9.5pt}body{margin:0;color:#202830;background:#edf0f4;font-family:"Microsoft YaHei","PingFang SC",Arial,sans-serif;line-height:1.32}.resume-page{width:210mm;min-height:297mm;margin:0 auto;padding:10mm 12mm;background:white}h1{font-size:20pt;font-weight:700;letter-spacing:1.5pt;line-height:1.15;margin:0 0 6pt;color:#162b40}.identity{display:flex;justify-content:space-between;gap:12pt;font-size:8.6pt;line-height:1.55;margin-bottom:4pt}.contact{text-align:right;white-space:nowrap}h2{font-size:10.5pt;line-height:1.25;font-weight:700;color:#173858;border-bottom:.5pt solid #b2bfcb;margin:5pt 0 2.5pt;padding-bottom:2pt;break-after:avoid}h3{font-size:1.02rem;line-height:1.35;margin:4pt 0 1.5pt;break-after:avoid;font-weight:700}.project-heading{display:flex;justify-content:space-between;gap:8pt;align-items:baseline}.entry-date{white-space:nowrap;font-size:.9rem;font-weight:400;color:#4c5966}p{margin:0 0 1pt;word-break:normal;line-break:strict;text-wrap:pretty;text-align:justify;text-align-last:left;orphans:2;widows:2}.point{margin-left:9pt;position:relative}.point:before{content:'';width:2.3pt;height:2.3pt;border-radius:50%;background:#536576;position:absolute;left:-7pt;top:.6em}strong{font-weight:700}@media print{body{background:white}.resume-page{min-height:0;margin:0;box-shadow:none}.point:before{print-color-adjust:exact;-webkit-print-color-adjust:exact}}@media screen{.resume-page{box-shadow:0 1px 7px #0002}}
  </style></head><body><article class="resume-page"><h1>${escape(p.name)}</h1><div class="identity"><div>${escape(p.education)}<br>${escape(p.qualifications)}</div><div class="contact">电话：${escape(p.phone)}<br>邮箱：${escape(p.email)}</div></div><h2>个人概述</h2><p>${inline(r.summary)}</p>${body(r.content)}</article></body></html>`}
  function fit(doc){const sheet=doc.querySelector('.resume-page');let size=9.5;const limit=297/25.4*96;doc.documentElement.style.fontSize=size+'pt';while(sheet.scrollHeight>limit+1&&size>9){size=Math.round((size-.1)*10)/10;doc.documentElement.style.fontSize=size+'pt'}return {fits:sheet.scrollHeight<=limit+1,fontSize:size,height:sheet.scrollHeight,limit}}
  const api={html,fit};root.ResumeDocument=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
