const jobFilters={city:'',category:'',salary:'',query:''};
const jobCategories=['互联网产品','规划咨询与建设'];
function salaryMatch(job){
 const low=Number(job.salaryMin),high=Number(job.salaryMax);
 if(!low||!high)return 'unknown';
 if(low>=15000&&high<=30000)return 'target';
 return high>=15000&&low<=30000?'overlap':'outside';
}
function visibleJobs(){return data.jobs.filter(x=>
 (!jobFilters.city||x.city===jobFilters.city)&&(!jobFilters.category||x.category===jobFilters.category)&&
 (!jobFilters.salary||salaryMatch(x)===jobFilters.salary)&&
 (!jobFilters.query||[x.title,x.company,x.requirements,x.analysis].join(' ').toLowerCase().includes(jobFilters.query.toLowerCase()))
 ).sort((a,b)=>(a.city==='贵阳'?0:1)-(b.city==='贵阳'?0:1));}
function jobsView(){
 const filtered=visibleJobs(), obj=editing?.type==='jobs'?(data.jobs.find(x=>x.id===editing.id)||{}):null;
 const cityList=[...new Set(['贵阳','重庆','长沙','昆明','武汉','西安',...data.jobs.map(x=>x.city).filter(Boolean)])].filter(c=>!(data.searchPreferences?.excludedCities||[]).includes(c));
 const select=(id,label,options,current)=>`<label>${label}<select id="${id}"><option value="">全部</option>${options.map(([v,t])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
 const editor=obj?`<form class="card collection-form" data-type="jobs"><h2>${obj.id?'编辑岗位':'新增岗位'}</h2><div class="form-grid"><label>方向分类<select name="category">${jobCategories.map(c=>`<option ${obj.category===c?'selected':''}>${c}</option>`).join('')}</select></label>${fields([['city','城市'],['title','岗位名称'],['company','单位'],['fitTrack','匹配方向'],['salary','薪资原文'],['salaryMin','月薪下限（元；年薪岗位留空）'],['salaryMax','月薪上限（元；年薪岗位留空）'],['url','招聘链接'],['companyUrl','公司官网链接'],['companyUrlNote','官网说明'],['status','申请状态'],['sourceStatus','来源核验状态'],['requirements','岗位要求','textarea'],['responsibilities','岗位职责','textarea'],['analysis','匹配分析','textarea'],['details','详细信息','textarea']],obj)}</div><div class="row-actions"><button type="button" data-cancel>取消</button><button class="primary">保存</button></div></form>`:'';
 const salaryLabels={target:'薪资符合15–30K',overlap:'薪资部分重叠',unknown:'薪资待确认',outside:'目标薪资以外'};
 return title('目标岗位','贵阳优先 · 期望月薪15K—30K · 建筑与城市更新、设计管理、数字化产品')+
 `<div class="card job-filters">${select('job-city','城市',cityList.map(c=>[c,c==='贵阳'?'贵阳（首选）':c==='昆明'?'昆明（云南）':c==='武汉'?'武汉（湖北）':c]),jobFilters.city)}${select('job-category','岗位方向',jobCategories.map(c=>[c,c]),jobFilters.category)}${select('job-salary','薪资范围',[['target','区间落在15–30K内'],['overlap','与15–30K部分重叠'],['unknown','年薪 / 面议 / 待确认'],['outside','目标区间以外']],jobFilters.salary)}<label>岗位 / 公司关键词<input id="job-query" value="${esc(jobFilters.query)}"></label><button id="job-reset">重置筛选</button></div><div class="toolbar"><span>显示 ${filtered.length} / ${data.jobs.length} 个岗位</span><button class="primary" data-new="jobs">新增岗位</button></div>`+editor+
 `<div class="list">${filtered.map(x=>`<article class="item"><div class="item-head"><div><h3>${esc(x.title)} · ${esc(x.company)}</h3><div><span class="badge">${esc(x.city||'城市待确认')}</span><span class="badge">${esc(x.category||'未分类')}</span><span class="badge">${salaryLabels[salaryMatch(x)]}</span>${x.fitTrack?`<span class="badge">${esc(x.fitTrack)}</span>`:''}</div><p><strong>${esc(x.salary||'薪资待确认')}</strong> · ${esc(x.status||'待核实')}</p></div><div class="toolbar"><button data-edit="jobs" data-id="${esc(x.id)}">编辑</button><button class="danger" data-delete="jobs" data-id="${esc(x.id)}">删除</button></div></div><p>${esc(x.requirements)}</p>${x.analysis?`<p><strong>匹配分析：</strong>${esc(x.analysis)}</p>`:''}<p class="muted">${esc(x.sourceStatus||'原有存档，当前在招状态待确认')}${x.checkedAt?` · 检索日期 ${esc(x.checkedAt)}`:''}</p><div class="toolbar" style="margin-top:12px">${/^https?:\/\//i.test(x.url||'')?`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">打开招聘链接</a>`:''}${/^https?:\/\//i.test(x.companyUrl||'')?`<a href="${esc(x.companyUrl)}" target="_blank" rel="noopener noreferrer">打开公司官网</a>`:'<span class="muted">公司官网待确认</span>'}${/^https?:\/\//i.test(x.sourceUrl||'')?`<a href="${esc(x.sourceUrl)}" target="_blank" rel="noopener noreferrer">查看资料来源</a>`:''}</div>${x.companyUrlNote?`<p class="muted">${esc(x.companyUrlNote)}</p>`:''}<details><summary>查看职责与完整资料</summary><p style="white-space:pre-wrap">${esc([x.responsibilities,x.details].filter(Boolean).join('\n\n'))}</p></details></article>`).join('')||'<div class="empty">没有符合当前筛选条件的岗位，可切换城市或放宽筛选条件。</div>'}</div>`;
}
function bindJobFilters(){
 for(const [id,key] of [['job-city','city'],['job-category','category'],['job-salary','salary'],['job-query','query']])document.getElementById(id)?.addEventListener('change',e=>{jobFilters[key]=e.target.value;editing=null;render()});
 document.getElementById('job-reset')?.addEventListener('click',()=>{Object.keys(jobFilters).forEach(k=>jobFilters[k]='');editing=null;render()});
}

