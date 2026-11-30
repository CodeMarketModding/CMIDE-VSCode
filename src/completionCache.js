'use strict';
const {commentOrString}=require('./lookup');
const {languageFor}=require('./languages');
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
class CompletionCache {
  constructor(){this.active=new Map();this.ready=false;this.generation=0;this.nextRefresh=0;this.refreshing=false;this.pattern=null;}
  reset(){this.generation++;this.active.clear();this.ready=false;this.nextRefresh=0;this.refreshing=false;this.pattern=null;}
  async refresh(bridge,file){
    if(this.refreshing||!file||!bridge.session)return;this.refreshing=true;const generation=this.generation,session=bridge.session,world=bridge.world;
    const targets=languageFor(bridge.language)?.completionTargets||[];
    const staging=new Map();try{
      for(const name of targets){if(generation!==this.generation||session!==bridge.session||world!==bridge.world)return;const text=name+'.';
        const response=await bridge.request('complete',{path:file,text,caret:text.length,forced:true});
        staging.set(name,(response.items||[]).map(item=>JSON.parse(item)));}
      if(generation===this.generation&&session===bridge.session&&world===bridge.world){this.active=staging;this.pattern=targets.length?new RegExp('(?<![\\w.)])\\b('+targets.map(escape).join('|')+')\\.([\\w]*)$'):null;this.ready=true;this.nextRefresh=Date.now()+10000;}
    }finally{if(generation===this.generation)this.refreshing=false;}
  }
  complete(code,caret,forced){
    if(!this.ready||!this.pattern||Date.now()>=this.nextRefresh||caret<0||caret>code.length||commentOrString(code,caret))return null;
    const match=code.slice(0,caret).match(this.pattern);
    if(!match||!this.active.has(match[1]))return null;
    const prefix=match[2],items=this.active.get(match[1]).filter(x=>x.label.toLowerCase().startsWith(prefix.toLowerCase())).sort((a,b)=>Number(!a.label.startsWith(prefix))-Number(!b.label.startsWith(prefix)));
    if(!forced&&items.length===1&&items[0].label===prefix)items.length=0;
    return {from:caret-prefix.length,items};
  }
}
module.exports={CompletionCache};
