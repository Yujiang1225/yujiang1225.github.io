const jobFilters={review:'默认列表',city:'',category:'',salary:'',query:''};
const jobCategories=['互联网产品','规划咨询与建设'];
const reviewStatuses=['自主收藏','优先核实','待补信息','不匹配','历史存档','已核实推荐'];
function isRetainedGuiyang(job){return job.city==='贵阳'||job.retentionPolicy==='增补保留'}
function screeningStatus(job){return job.reviewStatus||job.screening?.status||'待补信息'}
function salaryMatch(job){
 const low=Number(job.salaryMin),high=Number(job.salaryMax);
 if(!low||!high)return 'unknown';
 if(low>=15000&&high<=30000)return 'target';
 return high>=15000&&low<=30000?'overlap':'outside';
}
function visibleJobs(){return data.jobs.filter(x=>
 (!jobFilters.review||(jobFilters.review==='默认列表'?(isRetainedGuiyang(x)||screeningStatus(x)==='优先核实'):screeningStatus(x)===jobFilters.review))&&
 (!jobFilters.city||x.city===jobFilters.city)&&(!jobFilters.category||x.category===jobFilters.category)&&
 (!jobFilters.salary||salaryMatch(x)===jobFilters.salary)&&
 (!jobFilters.query||[x.title,x.company,x.requirements,x.analysis].join(' ').toLowerCase().includes(jobFilters.query.toLowerCase()))
 ).sort((a,b)=>(a.city==='贵阳'?0:1)-(b.city==='贵阳'?0:1));}
function jobScreeningCard(job){
 const s=job.screening;
 if(job.collectionOrigin==='用户手动收集')return '<p class="muted">用户手动收集 · 完整保留。匹配分析仅供你二次判断，不用于自动淘汰。</p><details><summary>查看匹配提示</summary><p>'+esc(s?.strengths||'')+'</p><p>'+esc(s?.gaps||'')+'</p></details>';
 if(!s)return '<p class="muted">尚未完成匹配筛选，请补齐完整JD、薪资及招聘有效性。</p>';
 return '<div class="card" style="margin-top:12px"><p><strong>当前筛选：'+esc(screeningStatus(job))+'</strong></p>'+(s.strengths?'<p><strong>经验对应：</strong>'+esc(s.strengths)+'</p>':'')+'<p><strong>缺口 / 未确认：</strong>'+esc(s.gaps)+'</p><p><strong>下一步：</strong>'+esc(s.next)+'</p><p class="muted">评估日期 '+esc(s.assessedAt)+' · '+esc(s.basis)+'</p></div>';
}
function jobsView(){
 const filtered=visibleJobs(), obj=editing?.type==='jobs'?(data.jobs.find(x=>x.id===editing.id)||{}):null;
 const cityList=[...new Set(['贵阳','重庆','长沙','昆明','武汉','西安',...data.jobs.map(x=>x.city).filter(Boolean)])].filter(c=>!(data.searchPreferences?.excludedCities||[]).includes(c));
 const select=(id,label,options,current)=>`<label>${label}<select id="${id}"><option value="">全部</option>${options.map(([v,t])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
 const editor=obj?`<form class="card collection-form" data-type="jobs"><h2>${obj.id?'编辑岗位':'新增岗位'}</h2><div class="form-grid"><label>筛选结论<select name="reviewStatus">${reviewStatuses.map(c=>`<option ${screeningStatus(obj)===c?'selected':''}>${c}</option>`).join('')}</select></label><label>方向分类<select name="category">${jobCategories.map(c=>`<option ${obj.category===c?'selected':''}>${c}</option>`).join('')}</select></label>${fields([['city','城市'],['title','岗位名称'],['company','单位'],['fitTrack','匹配方向'],['salary','薪资原文'],['salaryMin','月薪下限（元；年薪岗位留空）'],['salaryMax','月薪上限（元；年薪岗位留空）'],['url','招聘链接'],['companyUrl','公司官网链接'],['companyUrlNote','官网说明'],['status','申请状态'],['sourceStatus','来源核验状态'],['requirements','岗位要求','textarea'],['responsibilities','岗位职责','textarea'],['analysis','补充匹配分析 / 复核说明','textarea'],['details','详细信息','textarea']],obj)}</div><div class="row-actions"><button type="button" data-cancel>取消</button><button class="primary">保存</button></div></form>`:'';
 const salaryLabels={target:'薪资符合15–30K',overlap:'薪资部分重叠',unknown:'薪资待确认',outside:'目标薪资以外'};
 const counts=Object.fromEntries(reviewStatuses.map(s=>[s,data.jobs.filter(x=>screeningStatus(x)===s).length]));
 const screeningSummary=`<div class="card"><h2>贵阳完整保留，外地按匹配筛选</h2><p>本科 · 八年以上建筑 / 策划与项目负责经验 · 贵阳优先 · 目标固定月薪15K—30K</p><p>贵阳岗位只增不减，默认完整展示；自主收藏由你决定是否申请。外地岗位按硬条件与经验匹配筛选。</p><p>主线：建筑与城市更新方案、设计管理、项目负责。转型线：能使用行业经验的To B数字化产品。建筑年限不代替专职产品、独立可研或招商运营年限。</p><p>${reviewStatuses.map(s=>`${esc(s)} <strong>${counts[s]}</strong>`).join(' · ')}</p><p class="muted">优先核实是下一步沟通清单，仍有待确认条件；只有完整要求、薪资与招聘有效性核实后，才标记为已核实推荐。${data.jobScreening?.assessedAt?` 本次筛选：${esc(data.jobScreening.assessedAt)}。`:''}</p></div>`;
 return title('目标岗位','贵阳优先 · 期望月薪15K—30K · 建筑与城市更新、设计管理、数字化产品')+screeningSummary+
 `<div class="card job-filters">${select('job-review','查看范围',[['默认列表','贵阳全部＋外地优先核实'],...reviewStatuses.map(c=>[c,c])],jobFilters.review)}${select('job-city','城市',cityList.map(c=>[c,c==='贵阳'?'贵阳（首选）':c==='昆明'?'昆明（云南）':c==='武汉'?'武汉（湖北）':c]),jobFilters.city)}${select('job-category','岗位方向',jobCategories.map(c=>[c,c]),jobFilters.category)}${select('job-salary','薪资范围',[['target','区间落在15–30K内'],['overlap','与15–30K部分重叠'],['unknown','年薪 / 面议 / 待确认'],['outside','目标区间以外']],jobFilters.salary)}<label>岗位 / 公司关键词<input id="job-query" value="${esc(jobFilters.query)}"></label><button id="job-reset">恢复默认列表</button></div><div class="toolbar"><span>显示 ${filtered.length} / ${data.jobs.length} 条候选记录</span><button class="primary" data-new="jobs">新增岗位</button></div>`+editor+
 `<div class="list">${filtered.map(x=>`<article class="item"><div class="item-head"><div><h3>${esc(x.title)} · ${esc(x.company)}</h3><div><span class="badge">${esc(x.city||'城市待确认')}</span><span class="badge">${esc(x.category||'未分类')}</span><span class="badge">${salaryLabels[salaryMatch(x)]}</span>${x.fitTrack?`<span class="badge">${esc(x.fitTrack)}</span>`:''}</div><p><strong>${esc(x.salary||'薪资待确认')}</strong> · ${esc(x.status||'待核实')}</p></div><div class="toolbar"><button data-edit="jobs" data-id="${esc(x.id)}">编辑</button>${isRetainedGuiyang(x)?'<span class="muted">贵阳保留</span>':`<button class="danger" data-delete="jobs" data-id="${esc(x.id)}">删除</button>`}</div></div><p>${esc(x.requirements)}</p>${jobScreeningCard(x)}${!x.screening&&x.analysis?`<p><strong>匹配分析：</strong>${esc(x.analysis)}</p>`:''}<p class="muted">${esc(x.sourceStatus||'原有存档，当前在招状态待确认')}${x.checkedAt?` · 检索日期 ${esc(x.checkedAt)}`:''}</p><div class="toolbar" style="margin-top:12px">${/^https?:\/\//i.test(x.url||'')?`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">打开招聘链接</a>`:''}${/^https?:\/\//i.test(x.companyUrl||'')?`<a href="${esc(x.companyUrl)}" target="_blank" rel="noopener noreferrer">打开公司官网</a>`:'<span class="muted">公司官网待确认</span>'}${/^https?:\/\//i.test(x.sourceUrl||'')?`<a href="${esc(x.sourceUrl)}" target="_blank" rel="noopener noreferrer">查看资料来源</a>`:''}</div>${x.companyUrlNote?`<p class="muted">${esc(x.companyUrlNote)}</p>`:''}<details><summary>查看职责与完整资料</summary><p style="white-space:pre-wrap">${esc([x.responsibilities,x.details,x.analysis?'原有分析 / 补充说明（最新结论见上方筛选）：'+x.analysis:''].filter(Boolean).join('\n\n'))}</p></details></article>`).join('')||'<div class="empty">没有符合当前筛选条件的岗位，可切换城市或放宽筛选条件。</div>'}</div>`;
}
function bindJobFilters(){
 for(const [id,key] of [['job-review','review'],['job-city','city'],['job-category','category'],['job-salary','salary'],['job-query','query']])document.getElementById(id)?.addEventListener('change',e=>{jobFilters[key]=e.target.value;if(key==='city'&&e.target.value==='贵阳')jobFilters.review='';editing=null;render()});
 document.getElementById('job-reset')?.addEventListener('click',()=>{Object.keys(jobFilters).forEach(k=>jobFilters[k]='');jobFilters.review='默认列表';editing=null;render()});
}

