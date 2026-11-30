'use strict';
const JAVASCRIPT_KEY='javascript';
const sdkTargets=['robot','store','Direction','Product','Entity','Season'];
const LANGUAGES={
  csharp:{id:'codemarket-csharp',name:'C#',completionTargets:[...sdkTargets,'Console']},
  java:{id:'codemarket-java',name:'Java',completionTargets:[...sdkTargets,'System.out']},
  [JAVASCRIPT_KEY]:{id:'codemarket-javascript',name:'JavaScript',completionTargets:[...sdkTargets,'console']}
};
function languageFor(key){return Object.hasOwn(LANGUAGES,key)?LANGUAGES[key]:null;}
function supportedNames(){const names=Object.values(LANGUAGES).map(x=>x.name);return names.slice(0,-1).join(', ')+' or '+names.at(-1);}
module.exports={JAVASCRIPT_KEY,LANGUAGES,languageFor,supportedNames};
